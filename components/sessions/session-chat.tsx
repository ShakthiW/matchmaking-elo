"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { MessageCircle, Repeat, Send } from "lucide-react";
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
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={pending}
        onClick={run}
        className="inline-flex items-center gap-1.5 rounded-xl border border-court/40 bg-court-soft/60 px-3.5 py-2 text-xs font-semibold text-court-strong hover:bg-court-soft transition-colors disabled:opacity-60"
      >
        <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {pending ? "Scheduling..." : `Spawn Next (${recurrenceRule})`}
        </span>
      </button>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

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

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setError(null);
    const toSend = body;
    setBody("");
    startTransition(async () => {
      const res = await postSessionMessageAction(sessionId, toSend);
      if (res.error) {
        setError(res.error);
        setBody(toSend);
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <div>
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Session Logistics Thread ({messages.length})</span>
        </h2>
        <p className="text-xs text-muted-foreground">
          Scoped to court numbers, shuttle tubes, and rides — visible only to confirmed &amp;
          waitlisted attendees.
        </p>
      </div>

      {messages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          No updates yet. Post the court number or shuttle plan here.
        </p>
      ) : (
        <ul className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {messages.map((m) => (
            <li
              key={m.id}
              className="rounded-xl bg-surface-muted/60 px-3.5 py-2.5 text-xs space-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/players/${m.sender_slug || m.sender_id}`}
                  className="font-semibold hover:text-court"
                >
                  {m.sender_name}
                </Link>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {formatShortTime(m.created_at)}
                </span>
              </div>
              <p className="text-foreground/90 leading-relaxed">{m.body}</p>
            </li>
          ))}
        </ul>
      )}

      {error ? <p className="text-xs text-red-600 dark:text-red-400">{error}</p> : null}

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
          className="inline-flex items-center gap-1.5 rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white hover:bg-court-strong disabled:opacity-50 shrink-0"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
}

