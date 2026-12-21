import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, QrCode, Scale, Swords } from "lucide-react";
import { ChallengeResponseControls } from "@/components/matches/challenge-actions";
import { MatchesBoardSkeleton } from "@/components/ui/skeletons";
import { getSportConfig } from "@/lib/api/rally";
import { getMyChallengesAndMatches, type MatchSummary } from "@/lib/api/matchmaking";
import { requireSession, resolveActiveSport } from "@/lib/auth/session";
import { formatScoringLabel, getSportMeta, isDoublesFormat } from "@/lib/sports";

export const metadata: Metadata = {
  title: "Matches",
};

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

function MatchCard({ m }: { m: MatchSummary }) {
  const isDoubles = isDoublesFormat(m.format_id);
  const sportMeta = getSportMeta(m.sport_id);
  const actionLabel =
    m.status === "scheduled" || m.status === "ready" || m.status === "in_progress"
      ? "Record Score →"
      : m.status === "awaiting_confirmation"
        ? "Review / Confirm →"
        : "View Match →";

  return (
    <Link
      href={`/matches/${m.id}`}
      className="rally-card rounded-2xl p-5 space-y-2.5 hover:border-court/55 transition-colors block"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold capitalize ${
              m.status === "awaiting_confirmation"
                ? "bg-trophy-soft text-trophy"
                : m.status === "disputed"
                  ? "bg-smash-soft text-smash"
                  : "bg-court-soft text-court-strong"
            }`}
          >
            {m.status.replaceAll("_", " ")} · {m.match_type}
          </span>
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold uppercase text-muted-foreground">
            {sportMeta.name} · {isDoubles ? "Doubles 2v2" : "Singles"}
            {m.round_number ? ` · R${m.round_number}` : ""}
          </span>
        </div>
        <span className="text-xs font-bold text-muted-foreground tabular-nums">
          vs {m.opponent_rating} {isDoubles ? "avg rating" : "rating"}
        </span>
      </div>
      <div>
        <p className="text-sm font-extrabold">vs {m.opponent_name}</p>
        {m.partner_name ? (
          <p className="text-xs font-semibold text-court-strong mt-0.5">
            Partner: {m.partner_name}
          </p>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
        <span>{formatSLTime(m.scheduled_at)}</span>
      </p>
      <p className="text-xs text-muted-foreground truncate">
        {m.venue_snapshot?.venue_name ?? "Colombo venue"} · External court booking
      </p>
      <div className="pt-2.5 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Scoring: {formatScoringLabel(m.scoring_profile_id)}</span>
        <span className="text-court-strong font-extrabold inline-flex items-center gap-1">
          {actionLabel}
        </span>
      </div>
    </Link>
  );
}

async function MyMatchesBoard({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ tab?: string }>;
}) {
  const [sp, session] = await Promise.all([
    searchParamsPromise,
    requireSession(),
  ]);
  const activeSport = await resolveActiveSport(session);
  const activeSportMeta = getSportMeta(activeSport);
  const data = await getMyChallengesAndMatches(activeSport);

  if (!data) {
    return (
      <div className="rally-card rounded-2xl p-8 text-center space-y-3">
        <Swords className="mx-auto h-7 w-7 text-court" aria-hidden="true" />
        <p className="text-sm font-bold">Could not load your matches right now</p>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Please refresh or head to Discover to challenge players and join Colombo sessions.
        </p>
        <Link
          href="/discover"
          className="btn-tactile-court inline-block rounded-xl px-5 py-2.5 text-xs font-extrabold"
        >
          Go to Discover
        </Link>
      </div>
    );
  }

  const upcoming = data.matches.filter(
    (m) => m.status === "scheduled" || m.status === "ready" || m.status === "in_progress"
  );
  const awaiting = data.matches.filter((m) => m.status === "awaiting_confirmation");
  const completed = data.matches.filter(
    (m) => m.status === "confirmed" || m.status === "rating_processed"
  );
  const disputed = data.matches.filter((m) => m.status === "disputed");

  const activeIncoming = data.incoming.filter(
    (c) => c.status === "proposed" || c.status === "countered"
  );
  const activeOutgoing = data.outgoing.filter(
    (c) => c.status === "proposed" || c.status === "countered"
  );

  const tab = sp.tab ?? "upcoming";
  const TABS = [
    { id: "upcoming", label: `Upcoming (${upcoming.length})` },
    { id: "invitations", label: `Invitations (${activeIncoming.length + activeOutgoing.length})` },
    { id: "awaiting", label: `Awaiting Confirmation (${awaiting.length})` },
    { id: "completed", label: `Completed (${completed.length})` },
    { id: "disputed", label: `Disputed (${disputed.length})` },
  ] as const;

  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-2 rounded-full border border-court/30 bg-court-soft/60 px-3 py-1 text-xs font-bold text-court-strong">
        <span className="h-2 w-2 rounded-full bg-court" aria-hidden="true" />
        <span>Showing {activeSportMeta.name} matches &amp; challenges only</span>
      </div>
      <nav
        aria-label="Match lifecycle buckets"
        className="flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Link
              key={t.id}
              href={`/matches?tab=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors tabular-nums ${
                active
                  ? "bg-court text-court-fg shadow-xs"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-court/40"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      {tab === "upcoming" ? (
        upcoming.length === 0 ? (
          <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-3">
            <p className="text-sm font-bold">No upcoming scheduled matches</p>
            <Link
              href="/discover"
              className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
            >
              <span>Find an opponent</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {upcoming.map((m) => (
              <MatchCard key={m.id} m={m} />
            ))}
          </div>
        )
      ) : null}

      {tab === "awaiting" ? (
        awaiting.length === 0 ? (
          <p className="rally-card rounded-2xl border-dashed p-6 text-center text-xs text-muted-foreground">
            No results awaiting confirmation.
          </p>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {awaiting.map((m) => (
              <MatchCard key={m.id} m={m} />
            ))}
          </div>
        )
      ) : null}

      {tab === "completed" ? (
        completed.length === 0 ? (
          <p className="rally-card rounded-2xl border-dashed p-6 text-center text-xs text-muted-foreground">
            No completed matches yet. Submit &amp; confirm a match score to earn your first rating update.
          </p>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {completed.map((m) => (
              <MatchCard key={m.id} m={m} />
            ))}
          </div>
        )
      ) : null}

      {tab === "disputed" ? (
        disputed.length === 0 ? (
          <p className="rally-card rounded-2xl border-dashed p-6 text-center text-xs text-muted-foreground">
            No disputed matches.
          </p>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {disputed.map((m) => (
              <MatchCard key={m.id} m={m} />
            ))}
          </div>
        )
      ) : null}

      {tab === "invitations" ? (
        <div className="space-y-5">
          <section className="space-y-3">
            <h2 className="text-sm font-bold">
              Incoming Invitations ({activeIncoming.length})
            </h2>
            {activeIncoming.length === 0 ? (
              <p className="rally-card rounded-2xl border-dashed p-5 text-xs text-muted-foreground">
                No pending incoming challenges.
              </p>
            ) : (
              activeIncoming.map((ch) => (
                <article
                  key={ch.id}
                  className="rally-card rounded-2xl border-court/35 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold">
                        From{" "}
                        <Link
                          href={`/players/${ch.challenger_slug}`}
                          className="hover:text-court-strong"
                        >
                          {ch.challenger_name}
                        </Link>{" "}
                        <span className="font-semibold text-xs text-muted-foreground tabular-nums">
                          ({ch.challenger_rating} rating)
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatSLTime(ch.proposed_at)} · {ch.venue_name}
                      </p>
                    </div>
                    <span className="rounded-full bg-smash-soft text-smash px-2.5 py-0.5 text-[11px] font-extrabold capitalize">
                      {ch.status} · {ch.match_type}
                    </span>
                  </div>
                  {ch.message ? (
                    <p className="text-xs italic text-foreground/80">
                      &ldquo;{ch.message}&rdquo;
                    </p>
                  ) : null}
                  <ChallengeResponseControls
                    challengeId={ch.id}
                    canRespond={ch.can_respond}
                    canCancel={ch.can_cancel}
                    mode={ch.mode}
                  />
                </article>
              ))
            )}
          </section>

          {activeOutgoing.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-sm font-bold">
                Sent &amp; Open Invitations ({activeOutgoing.length})
              </h2>
              {activeOutgoing.map((ch) => (
                <article
                  key={ch.id}
                  className="rally-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold">
                      {ch.mode === "quick"
                        ? `Quick ${ch.match_type === "ranked" ? "rated" : "casual"} challenge`
                        : ch.mode === "open"
                          ? `Open ${ch.match_type} match`
                          : `To ${ch.opponent_name || "Opponent"} (${ch.opponent_rating} rating)`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatSLTime(ch.proposed_at)} · {ch.venue_name} ·{" "}
                      <span className="capitalize font-semibold">{ch.status}</span>
                    </p>
                  </div>
                  {ch.mode === "quick" && ch.invite_token ? (
                    <Link
                      href={`/c/${ch.invite_token}`}
                      className="btn-tactile-court inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      Show QR
                    </Link>
                  ) : (
                    <ChallengeResponseControls
                      challengeId={ch.id}
                      canRespond={ch.can_respond}
                      canCancel={ch.can_cancel}
                      mode={ch.mode}
                    />
                  )}
                </article>
              ))}
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

async function ScoringProfilesSection() {
  const session = await requireSession();
  const activeSport = await resolveActiveSport(session);
  const activeSportMeta = getSportMeta(activeSport);
  const config = await getSportConfig(activeSport);
  if (!config) return null;

  return (
    <section className="space-y-3 pt-4 border-t border-border">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
          <Scale className="h-4.5 w-4.5 text-court" aria-hidden="true" />
          <span>{activeSportMeta.name} scoring formats</span>
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {config.scoring_profiles.map((profile) => (
          <article
            key={profile.id}
            className="rally-card rounded-2xl p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">{profile.name}</h3>
                {profile.is_default ? (
                  <span className="rounded-full bg-volt px-2.5 py-0.5 text-[10px] font-extrabold text-volt-fg">
                    Default
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                {profile.description}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-2 pt-3 border-t border-border text-[11px]">
              <div>
                <dt className="text-muted-foreground">Target / Cap</dt>
                <dd className="font-bold tabular-nums">
                  {profile.rules.points_per_game} / {profile.rules.max_score_cap}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Ranked Pool</dt>
                <dd className="font-bold">
                  {profile.ranked_eligible ? "Eligible" : "Casual Only"}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function MatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Matches</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your invitations, upcoming matches and scores to confirm. Both players confirm every
            result.
          </p>
        </div>
        <Link
          href="/challenges/quick"
          className="btn-tactile-court inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold"
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          Quick challenge
        </Link>
      </div>

      <Suspense fallback={<MatchesBoardSkeleton />}>
        <MyMatchesBoard searchParamsPromise={searchParams} />
      </Suspense>

      <Suspense fallback={null}>
        <ScoringProfilesSection />
      </Suspense>
    </div>
  );
}
