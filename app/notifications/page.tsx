import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { markAllNotificationsReadAction } from "@/lib/actions/matchmaking";
import { NotificationsSkeleton } from "@/components/ui/skeletons";
import { getNotifications } from "@/lib/api/matchmaking";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Notifications",
};

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function NotificationsList() {
  await requireSession();
  const data = await getNotifications();

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-3">
        <Bell className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-semibold">Unable to load notifications right now</p>
        <Link
          href="/app"
          className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground tabular-nums">
          {data.unread_count} unread {data.unread_count === 1 ? "notification" : "notifications"}
        </p>
        {data.unread_count > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
            >
              <CheckCheck className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>Mark all read</span>
            </button>
          </form>
        ) : null}
      </div>

      {data.notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-xs text-muted-foreground">
          You&apos;re all caught up — challenge alerts, waitlist promotions, and score
          confirmations will appear here.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {data.notifications.map((n) => (
            <li
              key={n.id}
              className={`rounded-2xl border p-4 transition-colors ${
                n.read_at
                  ? "border-border bg-surface"
                  : "border-court/40 bg-court-soft/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                  {formatTime(n.created_at)}
                </span>
              </div>
              {n.href ? (
                <Link
                  href={n.href}
                  className="mt-2 inline-block text-xs font-semibold text-court hover:underline"
                >
                  Open →
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Challenge invites, counter-proposals, waitlist promotions, and match alerts.
        </p>
      </div>
      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsList />
      </Suspense>
    </div>
  );
}

