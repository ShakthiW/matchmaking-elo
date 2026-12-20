import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Lock, MessageCircle, Users } from "lucide-react";
import { InboxLiveRefresh } from "@/components/chat/inbox-live-refresh";
import { PushToggle } from "@/components/chat/push-toggle";
import { getInbox, type Conversation } from "@/lib/api/chat";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Messages",
};

const timeFmt = new Intl.DateTimeFormat("en-LK", { timeStyle: "short", timeZone: "Asia/Colombo" });
const dateFmt = new Intl.DateTimeFormat("en-LK", { day: "numeric", month: "short", timeZone: "Asia/Colombo" });

function when(iso: string) {
  const d = new Date(iso);
  const sameDay = dateFmt.format(d) === dateFmt.format(new Date());
  return sameDay ? timeFmt.format(d) : dateFmt.format(d);
}

function preview(c: Conversation, viewerId: string) {
  const m = c.last_message;
  if (!m) return "No messages yet";
  if (m.kind === "system") return m.body;
  const who = m.sender_id === viewerId ? "You" : m.sender_name || "Player";
  return `${who}: ${m.body}`;
}

async function Inbox() {
  const session = await requireSession();
  const data = await getInbox();

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-2">
        <MessageCircle className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-semibold">Messages can&apos;t load right now</p>
        <p className="text-xs text-muted-foreground">Try again in a moment.</p>
      </div>
    );
  }

  if (data.conversations.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center space-y-3">
        <MessageCircle className="mx-auto h-8 w-8 text-court" aria-hidden="true" />
        <p className="text-sm font-bold">No chats yet</p>
        <p className="mx-auto max-w-xs text-xs text-muted-foreground">
          When someone accepts your challenge, or you accept theirs, a chat opens here so you can sort out the details.
        </p>
        <Link href="/discover" className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold">
          Find someone to play
        </Link>
      </div>
    );
  }

  const viewerId = session.user.id;
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
      {data.conversations.map((c) => {
        const closed = !c.can_post;
        return (
          <li key={c.id}>
            <Link
              href={`/messages/${c.id}`}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-surface-muted transition-colors"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  c.kind === "session" ? "bg-trophy/15 text-trophy" : "bg-court-soft text-court-strong"
                }`}
                aria-hidden="true"
              >
                {c.kind === "session" ? <Users className="h-4.5 w-4.5" /> : <MessageCircle className="h-4.5 w-4.5" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className={`truncate text-sm ${c.unread > 0 ? "font-black" : "font-bold"}`}>{c.title}</span>
                  <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">{when(c.last_activity_at)}</span>
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-xs ${c.unread > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}
                  >
                    {preview(c, viewerId)}
                  </span>
                  {c.unread > 0 ? (
                    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-smash px-1.5 text-[10px] font-black text-smash-fg tabular-nums">
                      {c.unread > 9 ? "9+" : c.unread}
                    </span>
                  ) : closed ? (
                    <Lock className="h-3 w-3 shrink-0 text-muted-foreground" aria-label="Closed" />
                  ) : null}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function InboxSkeleton() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-muted" />
      ))}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Match chats open when a challenge is accepted and close 48 hours after you play.
        </p>
      </div>
      <PushToggle />
      <InboxLiveRefresh />
      <Suspense fallback={<InboxSkeleton />}>
        <Inbox />
      </Suspense>
    </div>
  );
}
