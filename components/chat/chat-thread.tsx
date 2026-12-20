"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Flag, Lock, MapPin, Send, Swords, UserPlus } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import { useRealtime, type RealtimeEvent } from "@/components/chat/realtime-provider";
import {
  fetchChatMessagesAction,
  fetchConversationStateAction,
  markConversationReadAction,
  reportChatMessageAction,
  sendChatMessageAction,
  sendTypingAction,
} from "@/lib/actions/chat";
import type { ChatMessage, Conversation } from "@/lib/api/chat";
import { getSportMeta } from "@/lib/sports";

const MAX_LEN = 1000;
const POLL_MS = 10_000;
const QUICK_REPLIES = ["On my way", "Running 10 minutes late", "Court is booked", "Can we move the time?", "Good game!"];

type Local = ChatMessage & { pending?: boolean; failed?: boolean };

function newClientId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const timeFmt = new Intl.DateTimeFormat("en-LK", { timeStyle: "short", timeZone: "Asia/Colombo" });
const dayFmt = new Intl.DateTimeFormat("en-LK", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Colombo" });
const fullFmt = new Intl.DateTimeFormat("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });

function dayKey(iso: string) {
  return dayFmt.format(new Date(iso));
}

function hoursLeft(iso: string | null, now: number) {
  if (!iso) return null;
  return Math.max(0, (new Date(iso).getTime() - now) / 3_600_000);
}

function closesInLabel(h: number) {
  if (h < 1) return "less than an hour";
  const n = Math.round(h);
  return `${n} hour${n === 1 ? "" : "s"}`;
}

/** Merge server messages into local state: dedupe by id, then by client id (replacing the pending copy). */
function mergeMessages(current: Local[], incoming: ChatMessage[]): Local[] {
  if (incoming.length === 0) return current;
  const next = [...current];
  for (const m of incoming) {
    if (next.some((x) => x.id === m.id)) continue;
    const pendingIdx = m.client_msg_id ? next.findIndex((x) => x.pending && x.client_msg_id === m.client_msg_id) : -1;
    if (pendingIdx >= 0) next[pendingIdx] = m;
    else next.push(m);
  }
  return next.sort((a, b) => (a.pending ? 1 : 0) - (b.pending ? 1 : 0) || a.created_at.localeCompare(b.created_at));
}

export function ChatThread({
  conversation,
  initialMessages,
  initialHasMore,
  viewerId,
  friendsEnabled = false,
  embedded = false,
}: {
  conversation: Conversation;
  initialMessages: ChatMessage[];
  initialHasMore: boolean;
  viewerId: string;
  friendsEnabled?: boolean;
  embedded?: boolean;
}) {
  const rt = useRealtime();
  const [messages, setMessages] = useState<Local[]>(initialMessages);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [state, setState] = useState({
    status: conversation.status,
    closes_at: conversation.closes_at,
    can_post: conversation.can_post,
    read_only_reason: conversation.read_only_reason,
  });
  const [reads, setReads] = useState<Record<string, string | null | undefined>>(() =>
    Object.fromEntries(conversation.members.map((m) => [m.user_id, m.last_read_at]))
  );
  const [typing, setTyping] = useState<string[]>([]);
  const typingTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const [now, setNow] = useState(() => Date.now());
  const [body, setBody] = useState("");
  const [reporting, setReporting] = useState<ChatMessage | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastTypingSent = useRef(0);
  const stickToBottom = useRef(true);

  const convId = conversation.id;
  const names = Object.fromEntries(conversation.members.map((m) => [m.user_id, m.display_name]));
  const others = conversation.members.filter((m) => m.user_id !== viewerId);
  const lastServerId = [...messages].reverse().find((m) => !m.pending)?.id;

  async function catchUp() {
    const res = await fetchChatMessagesAction(convId, lastServerId ? { after: lastServerId } : {});
    if (res.ok) setMessages((cur) => mergeMessages(cur, res.data.messages));
    const s = await fetchConversationStateAction(convId);
    if (s) {
      setState({ status: s.status, closes_at: s.closes_at, can_post: s.can_post, read_only_reason: s.read_only_reason });
      setReads((r) => ({ ...r, ...Object.fromEntries(s.members.map((m) => [m.user_id, m.last_read_at])) }));
    }
  }

  // Live events for this conversation
  const subscribe = rt?.subscribe;
  useEffect(() => {
    if (!subscribe) return;
    const stopTyping = (uid: string) => {
      clearTimeout(typingTimers.current[uid]);
      setTyping((t) => t.filter((x) => x !== uid));
    };
    return subscribe((ev: RealtimeEvent) => {
      if (ev.type === "reconnected") {
        catchUp();
        return;
      }
      if (ev.conversation_id !== convId) return;
      if (ev.type === "message.new") {
        const m = ev.data as ChatMessage;
        setMessages((cur) => mergeMessages(cur, [m]));
        if (m.sender_id) stopTyping(m.sender_id);
      } else if (ev.type === "conversation.updated") {
        const d = ev.data as { status: "open" | "read_only"; closes_at: string | null };
        setState((s) => ({
          ...s,
          status: d.status,
          closes_at: d.closes_at,
          can_post: d.status === "open" && s.read_only_reason !== "blocked",
          read_only_reason: d.status === "open" ? s.read_only_reason : s.read_only_reason || "closed",
        }));
      } else if (ev.type === "conversation.read") {
        const d = ev.data as { user_id: string; read_at: string };
        setReads((r) => ({ ...r, [d.user_id]: d.read_at }));
      } else if (ev.type === "typing") {
        const d = ev.data as { user_id: string };
        if (d.user_id === viewerId) return;
        clearTimeout(typingTimers.current[d.user_id]);
        typingTimers.current[d.user_id] = setTimeout(() => stopTyping(d.user_id), 4000);
        setTyping((t) => (t.includes(d.user_id) ? t : [...t, d.user_id]));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscribe, convId, viewerId]);

  // Refresh the "closes in" countdown once a minute.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Polling fallback while the live connection is down.
  const connected = rt?.connected ?? false;
  useEffect(() => {
    if (connected) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") catchUp();
    }, POLL_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, lastServerId]);

  // Mark read whenever the newest message changes while the tab is visible.
  useEffect(() => {
    if (document.visibilityState !== "visible") return;
    markConversationReadAction(convId).then(() => rt?.refreshUnread());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convId, lastServerId]);

  // Messages that arrived while the tab was in the background count as read
  // once the player comes back to this chat.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      markConversationReadAction(convId).then(() => rt?.refreshUnread());
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convId]);

  // Keep scrolled to the newest message unless the reader scrolled up.
  useEffect(() => {
    const el = listRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const typingNames = typing.map((uid) => names[uid] ?? "Someone");

  async function send(text: string, retryOf?: Local) {
    const trimmed = text.trim();
    if (!trimmed || !state.can_post) return;
    const clientId = retryOf?.client_msg_id ?? newClientId();
    const temp: Local = {
      id: `local-${clientId}`,
      conversation_id: convId,
      sender_id: viewerId,
      sender_name: "You",
      sender_slug: "",
      kind: "text",
      body: trimmed,
      client_msg_id: clientId,
      created_at: new Date().toISOString(),
      pending: true,
    };
    stickToBottom.current = true;
    setMessages((cur) => [...cur.filter((m) => m.client_msg_id !== clientId || !m.pending), temp]);
    const res = await sendChatMessageAction(convId, trimmed, clientId);
    if (res.ok) {
      setMessages((cur) => mergeMessages(cur, [res.data]));
    } else {
      setMessages((cur) => cur.map((m) => (m.client_msg_id === clientId && m.pending ? { ...m, failed: true } : m)));
      if (res.status === 409 || res.status === 403) catchUp();
      emitToast({ title: "Message not sent", description: res.error, tone: "error" });
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = body;
    setBody("");
    send(text);
  }

  function onType(v: string) {
    setBody(v.slice(0, MAX_LEN));
    const now = Date.now();
    if (now - lastTypingSent.current > 3000 && v.trim()) {
      lastTypingSent.current = now;
      if (!rt?.send({ type: "typing", conversation_id: convId })) sendTypingAction(convId);
    }
  }

  async function loadOlder() {
    const first = messages.find((m) => !m.pending);
    if (!first) return;
    setLoadingOlder(true);
    stickToBottom.current = false;
    const res = await fetchChatMessagesAction(convId, { before: first.id });
    setLoadingOlder(false);
    if (res.ok) {
      setMessages((cur) => mergeMessages(res.data.messages, cur));
      setHasMore(res.data.has_more);
    }
  }

  // "Seen" under my last message, once every other member has read past it.
  const myLast = [...messages].reverse().find((m) => m.sender_id === viewerId && !m.pending);
  const seenByAll =
    myLast && others.length > 0 && others.every((o) => (reads[o.user_id] ?? "") >= myLast.created_at);

  const left = state.status === "open" ? hoursLeft(state.closes_at, now) : null;
  const isMatch = conversation.kind === "match";
  const friendName = others.length === 1 ? others[0].display_name : "them";

  return (
    <section
      className={`flex flex-col ${
        embedded ? "rally-card rounded-2xl h-[28rem]" : "h-[calc(100dvh-11rem)] md:h-[calc(100dvh-6rem)]"
      } min-h-[22rem] overflow-hidden`}
      aria-label={`Chat: ${conversation.title}`}
    >
      {conversation.match ? <MatchCard match={conversation.match} /> : null}

      {left !== null ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-trophy/10 px-4 py-2.5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-trophy" aria-hidden="true" />
            This chat closes in {closesInLabel(left)}.
          </p>
          {isMatch && others.length > 0 ? (
            <AddFriendButton enabled={friendsEnabled} name={friendName} />
          ) : null}
        </div>
      ) : null}

      <div
        ref={listRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {hasMore ? (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              onClick={loadOlder}
              disabled={loadingOlder}
              className="rounded-full border border-border px-3 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-surface-muted disabled:opacity-60"
            >
              {loadingOlder ? "Loading…" : "Show earlier messages"}
            </button>
          </div>
        ) : null}

        {messages.length === 0 ? (
          <p className="py-10 text-center text-xs text-muted-foreground">No messages yet. Say hi.</p>
        ) : null}

        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const showDay = !prev || dayKey(prev.created_at) !== dayKey(m.created_at);
          const mine = m.sender_id === viewerId;
          const grouped = prev && prev.sender_id === m.sender_id && prev.kind === "text" && !showDay;
          return (
            <div key={m.id}>
              {showDay ? (
                <p className="py-2 text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {dayKey(m.created_at)}
                </p>
              ) : null}
              {m.kind === "system" ? (
                <p className="mx-auto my-2 max-w-sm rounded-xl bg-surface-muted px-3 py-2 text-center text-[11px] leading-relaxed text-muted-foreground">
                  {m.body}
                </p>
              ) : (
                <div className={`group flex ${mine ? "justify-end" : "justify-start"} ${grouped ? "" : "pt-1.5"}`}>
                  <div className={`max-w-[80%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                    {!mine && !grouped ? (
                      <span className="px-1 pb-0.5 text-[11px] font-bold text-muted-foreground">
                        {m.sender_slug ? (
                          <Link href={`/players/${m.sender_slug}`} className="hover:text-court-strong">
                            {m.sender_name}
                          </Link>
                        ) : (
                          m.sender_name
                        )}
                      </span>
                    ) : null}
                    <div className="flex items-end gap-1.5">
                      {!mine && !m.pending ? (
                        <button
                          type="button"
                          onClick={() => setReporting(m)}
                          aria-label={`Report message from ${m.sender_name}`}
                          className="order-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-60 rounded-md p-1.5 text-muted-foreground hover:text-smash transition-opacity"
                        >
                          <Flag className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ) : null}
                      <p
                        title={fullFmt.format(new Date(m.created_at))}
                        className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                          mine
                            ? "bg-court text-court-fg rounded-br-md"
                            : "bg-surface-muted text-foreground rounded-bl-md"
                        } ${m.pending && !m.failed ? "opacity-70" : ""} ${m.failed ? "ring-2 ring-smash" : ""}`}
                      >
                        {m.body}
                      </p>
                    </div>
                    <span className="px-1 pt-0.5 text-[10px] text-muted-foreground tabular-nums">
                      {m.failed ? (
                        <button type="button" onClick={() => send(m.body, m)} className="font-bold text-smash hover:underline">
                          Not sent. Tap to retry
                        </button>
                      ) : m.pending ? (
                        "Sending…"
                      ) : (
                        <>
                          {timeFmt.format(new Date(m.created_at))}
                          {myLast?.id === m.id && seenByAll ? " · Seen" : ""}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {typingNames.length > 0 ? (
          <p className="px-1 pt-1 text-[11px] italic text-muted-foreground">
            {typingNames.join(", ")} {typingNames.length === 1 ? "is" : "are"} typing…
          </p>
        ) : null}
      </div>

      {state.can_post ? (
        <div className="border-t border-border bg-surface px-3 pt-2 pb-3 space-y-2">
          {isMatch ? (
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold hover:border-court/50 hover:bg-court-soft transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          ) : null}
          <form onSubmit={onSubmit} className="flex items-end gap-2">
            <label htmlFor={`chat-input-${convId}`} className="sr-only">
              Message
            </label>
            <textarea
              id={`chat-input-${convId}`}
              rows={1}
              value={body}
              maxLength={MAX_LEN}
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  onSubmit(e);
                }
              }}
              placeholder="Message"
              className="flex-1 min-w-0 max-h-32 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-court [field-sizing:content]"
            />
            <button
              type="submit"
              disabled={!body.trim()}
              aria-label="Send message"
              className="btn-tactile-court inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
          {body.length > MAX_LEN - 100 ? (
            <p className="text-right text-[10px] text-muted-foreground tabular-nums">
              {body.length}/{MAX_LEN}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 border-t border-border bg-surface-muted px-4 py-3 text-xs font-semibold text-muted-foreground">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {state.read_only_reason === "blocked"
            ? "You can't send messages in this chat."
            : "This chat is closed. You can still read it."}
        </div>
      )}

      {reporting ? <ReportDialog message={reporting} onClose={() => setReporting(null)} /> : null}
    </section>
  );
}

function MatchCard({ match }: { match: NonNullable<Conversation["match"]> }) {
  const sport = getSportMeta(match.sport_id);
  return (
    <Link
      href={`/matches/${match.id}`}
      className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 hover:bg-surface-muted transition-colors"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-court-soft text-court-strong" aria-hidden="true">
        <Swords className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1 text-xs">
        <span className="block font-bold">
          {sport.name} · {match.match_type === "ranked" ? "Ranked" : "Casual"}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {fullFmt.format(new Date(match.scheduled_at))}
          </span>
          {match.venue_name ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {match.venue_name}
            </span>
          ) : null}
        </span>
      </span>
      <span className="shrink-0 text-[11px] font-bold text-court-strong">View match</span>
    </Link>
  );
}

function AddFriendButton({ enabled, name }: { enabled: boolean; name: string }) {
  if (!enabled) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-[11px] font-bold text-muted-foreground">
        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
        Add friend · Coming soon
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => emitToast({ title: "Friends are almost here", description: `You'll be able to add ${name} soon.`, tone: "info" })}
      className="inline-flex items-center gap-1.5 rounded-full bg-court px-3 py-1 text-[11px] font-bold text-court-fg"
    >
      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
      Add {name} as a friend
    </button>
  );
}

const REPORT_REASONS = [
  { value: "harassment", label: "Harassment or bullying" },
  { value: "spam", label: "Spam or scam" },
  { value: "hate", label: "Hate speech" },
  { value: "threat", label: "Threats or safety concern" },
  { value: "other", label: "Something else" },
] as const;

function ReportDialog({ message, onClose }: { message: ChatMessage; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<(typeof REPORT_REASONS)[number]["value"]>("harassment");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await reportChatMessageAction(message.id, reason, details);
    setBusy(false);
    if (res.ok) {
      emitToast({ title: "Report sent", description: res.data.message, tone: "success" });
      onClose();
    } else {
      emitToast({ title: "Could not send report", description: res.error, tone: "error" });
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-0 text-foreground backdrop:bg-black/50"
    >
      <form onSubmit={submit} className="space-y-4 p-5">
        <div>
          <h2 className="text-base font-bold">Report message</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Our team reviews every report. {message.sender_name} won&apos;t know it was you.
          </p>
        </div>
        <blockquote className="rounded-xl bg-surface-muted px-3 py-2 text-xs italic line-clamp-3">{message.body}</blockquote>
        <fieldset className="space-y-1.5">
          <legend className="sr-only">Reason</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r.value} className="flex items-center gap-2 text-sm">
              <input type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} />
              {r.label}
            </label>
          ))}
        </fieldset>
        <label className="block text-xs font-semibold">
          Anything else? (optional)
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value.slice(0, 1000))}
            rows={3}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-court"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => ref.current?.close()} className="rounded-xl border border-border px-4 py-2 text-xs font-bold">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="rounded-xl bg-smash px-4 py-2 text-xs font-extrabold text-smash-fg disabled:opacity-60">
            {busy ? "Sending…" : "Send report"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
