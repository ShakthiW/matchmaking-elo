"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { MessageCircle, Repeat, Send } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import {
  postSessionMessageAction,
  spawnNextSessionAction,
} from "@/lib/actions/groups";
import type { SessionMessage } from "@/lib/api/groups";

function formatShortTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    timeStyle: "short",
    dateStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

export function SpawnNextSessionButton({
  sessionId,
  recurrenceRule,
}: {
  sessionId: string;
  recurrenceRule: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!recurrenceRule || recurrenceRule === "none") return null;

  function run() {
    startTransition(async () => {
      const res = await spawnNextSessionAction(sessionId);
      if (res?.error) {
        setError(res.error);
        emitToast({
          title: "Could not schedule next session",
          description: res.error,
          tone: "error",
        });
      }
    });
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={pending}
        onClick={run}
        className="inline-flex items-center gap-1.5 rounded-xl border border-volt/50 bg-white/10 px-3.5 py-2 text-xs font-extrabold text-volt hover:bg-volt hover:text-volt-fg transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {pending ? "Scheduling..." : `Spawn Next (${recurrenceRule})`}
        </span>
      </button>
      {error ? <p className="text-xs text-smash">{error}</p> : null}
    </div>
  );
}

type OptimisticMessage = SessionMessage & { sending?: boolean };

export function SessionLogisticsChat({
  sessionId,
  messages,
}: {
  sessionId: string;
  messages: SessionMessage[];
}) {
  const [pending, startTransition] = useTransition();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [optimisticMessages, addOptimisticMessage] = useOptimistic<
    OptimisticMessage[],
    string
  >(messages, (current, text) => [
    ...current,
    {
      id: `temp-${Date.now()}`,
      session_id: sessionId,
      sender_id: "me",
      sender_name: "You",
      sender_slug: "",
      body: text,
      created_at: new Date().toISOString(),
      sending: true,
    },
  ]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;
    setError(null);
    setBody("");
    startTransition(async () => {
      addOptimisticMessage(trimmed);
      const res = await postSessionMessageAction(sessionId, trimmed);
      if (res.error) {
        setError(res.error);
        setBody(trimmed);
        emitToast({
          title: "Message not sent",
          description: res.error,
          tone: "error",
        });
      }
    });
  }

  return (
    <section className="rally-card rounded-2xl p-5 space-y-4">
      <div>
        <h2 className="text-sm font-bold flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Session Logistics Thread ({optimisticMessages.length})</span>
        </h2>
        <p className="text-xs text-muted-foreground">
          Scoped to court numbers, shuttle tubes, and rides — visible only to confirmed &amp;
          waitlisted attendees.
        </p>
      </div>

      {optimisticMessages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          No updates yet. Post the court number or shuttle plan here.
        </p>
      ) : (
        <ul className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {optimisticMessages.map((m) => (
            <li
              key={m.id}
              className={`rounded-xl px-3.5 py-2.5 text-xs space-y-0.5 transition-opacity ${
                m.sending
                  ? "bg-court-soft/45 opacity-75"
                  : "bg-surface-muted/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {m.sender_slug ? (
                  <Link
                    href={`/players/${m.sender_slug}`}
                    className="font-bold hover:text-court-strong"
                  >
                    {m.sender_name}
                  </Link>
                ) : (
                  <span className="font-bold">{m.sender_name}</span>
                )}
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {m.sending ? "Sending..." : formatShortTime(m.created_at)}
                </span>
              </div>
              <p className="text-foreground/90 leading-relaxed">{m.body}</p>
            </li>
          ))}
        </ul>
      )}

      {error ? <p className="text-xs text-smash">{error}</p> : null}

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          id="session-chat-message"
          name="body"
          type="text"
          maxLength={500}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="e.g., We're on Court 3 — bringing Yonex AS-30 shuttles"
          aria-label="Session logistics message"
          className="flex-1 min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-court"
        />
        <button
          type="submit"
          disabled={pending || !body.trim()}
          className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
}
