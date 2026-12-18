import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, MapPin, Plus, Repeat, Trophy } from "lucide-react";
import {
  CoOrganizerToggleButton,
  SquadMembershipButton,
} from "@/components/squads/squad-actions";
import { getGroupDetail } from "@/lib/api/groups";

export const metadata: Metadata = {
  title: "Squad",
};

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function SquadDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const data = await getGroupDetail(id);

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <h1 className="text-lg font-bold">Squad not found</h1>
        <Link
          href="/discover?tab=squads"
          className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
        >
          Browse Colombo Squads
        </Link>
      </div>
    );
  }

  const { group, members, upcoming_sessions: sessions, viewer } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-court">
              Colombo Badminton Squad
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">{group.name}</h1>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>
                {group.playing_area} · {members.length}{" "}
                {members.length === 1 ? "member" : "members"}
              </span>
            </p>
            {group.description ? (
              <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                {group.description}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewer.can_host ? (
              <Link
                href={`/sessions/new?group=${encodeURIComponent(group.id)}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white hover:bg-court-strong"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Host Squad Session</span>
              </Link>
            ) : null}
            <SquadMembershipButton
              groupId={group.id}
              slug={group.slug}
              isMember={viewer.is_member}
              isOwner={viewer.is_owner}
            />
          </div>
        </div>
      </section>

      {/* Upcoming Squad Sessions */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Calendar className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Upcoming Squad Sessions ({sessions.length})</span>
        </h2>
        {sessions.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No upcoming squad sessions yet. Hosts &amp; co-organizers can post one to notify
            every member in 1 tap.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {sessions.map((s) => (
              <Link
                key={s.id}
                href={`/sessions/${s.id}`}
                className="rounded-xl border border-border bg-surface-muted/40 p-4 hover:border-court/50 transition-colors space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{s.title}</span>
                  {s.recurrence_rule !== "none" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-court-soft px-2 py-0.5 text-[10px] font-semibold text-court-strong capitalize">
                      <Repeat className="h-3 w-3" aria-hidden="true" />
                      {s.recurrence_rule}
                    </span>
                  ) : null}
                </div>
                <p className="text-muted-foreground">
                  {formatSLTime(s.starts_at)} · {s.venue_name}
                </p>
                <p className="font-semibold text-court tabular-nums">
                  {s.confirmed_count} / {s.max_players} spots confirmed →
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Squad Internal Elo Mini-Leaderboard */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Trophy className="h-4 w-4 text-accent-amber" aria-hidden="true" />
          <span>Squad Elo Ladder &amp; Roster ({members.length})</span>
        </h2>
        <ul className="divide-y divide-border text-xs">
          {members.map((m, idx) => (
            <li
              key={m.user_id}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-muted font-extrabold tabular-nums">
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <Link
                    href={`/players/${m.slug || m.user_id}`}
                    className="font-bold text-sm hover:text-court truncate block"
                  >
                    {m.display_name}
                  </Link>
                  <p className="text-[11px] text-muted-foreground capitalize">
                    {m.role.replace("_", " ")} · {m.wins}W–{m.losses}L ·{" "}
                    {m.reliability_score}% reliable
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-extrabold tabular-nums">
                  {m.current_rating.toLocaleString()} Elo
                </span>
                {viewer.is_owner ? (
                  <CoOrganizerToggleButton
                    groupId={group.id}
                    slug={group.slug}
                    userId={m.user_id}
                    currentRole={m.role}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function SquadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-40 rounded-2xl border border-border bg-surface animate-pulse" />
          <div className="h-48 rounded-2xl border border-border bg-surface animate-pulse" />
        </div>
      }
    >
      <SquadDetailContent paramsPromise={params} />
    </Suspense>
  );
}
