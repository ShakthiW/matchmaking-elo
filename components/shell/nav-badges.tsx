import {
  getMyChallengesAndMatches,
  getNotifications,
} from "@/lib/api/matchmaking";
import { resolveActiveSport } from "@/lib/auth/session";

export async function NotificationBadgePill({
  compact = false,
}: {
  compact?: boolean;
}) {
  const notifs = await getNotifications();
  const count = notifs?.unread_count ?? 0;
  if (count <= 0) return null;

  const label = count > 9 ? "9+" : String(count);

  if (compact) {
    return (
      <span
        aria-label={`${count} unread notifications`}
        className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-smash px-1 text-[10px] font-black text-smash-fg tabular-nums ring-2 ring-surface"
      >
        {label}
      </span>
    );
  }

  return (
    <span
      aria-label={`${count} unread notifications`}
      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-smash px-1.5 text-[10px] font-black text-smash-fg tabular-nums"
    >
      {label}
    </span>
  );
}

export async function MatchesBadgePill({
  compact = false,
}: {
  compact?: boolean;
}) {
  const activeSport = await resolveActiveSport();
  const matchData = await getMyChallengesAndMatches(activeSport);
  if (!matchData) return null;

  const incomingPending = matchData.incoming.filter(
    (c) => (c.status === "proposed" || c.status === "countered") && c.can_respond
  ).length;
  const awaitingConfirm = matchData.matches.filter(
    (m) => m.status === "awaiting_confirmation"
  ).length;
  const count = incomingPending + awaitingConfirm;

  if (count <= 0) return null;
  const label = count > 9 ? "9+" : String(count);

  if (compact) {
    return (
      <span
        aria-label={`${count} match actions needed`}
        className="absolute top-0.5 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-smash px-1 text-[9px] font-black text-smash-fg tabular-nums ring-2 ring-surface"
      >
        {label}
      </span>
    );
  }

  return (
    <span
      aria-label={`${count} match actions needed`}
      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-smash px-1.5 text-[10px] font-black text-smash-fg tabular-nums"
    >
      {label}
    </span>
  );
}
