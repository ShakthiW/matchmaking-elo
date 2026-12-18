import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, CheckCircle, Scale, Swords } from "lucide-react";
import { ChallengeResponseControls } from "@/components/matches/challenge-actions";
import { getBadmintonConfig } from "@/lib/api/rally";
import { getMyChallengesAndMatches } from "@/lib/api/matchmaking";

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

async function MyMatchesBoard() {
  const data = await getMyChallengesAndMatches();

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-3">
        <Swords className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm font-semibold">Sign in to manage challenges &amp; matches</p>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Accept invitations, negotiate court times, and record mutually confirmed BWF
          3×15 or 3×21 match results.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const activeIncoming = data.incoming.filter(
    (c) => c.status === "proposed" || c.status === "countered"
  );
  const activeOutgoing = data.outgoing.filter(
    (c) => c.status === "proposed" || c.status === "countered"
  );

  return (
    <div className="space-y-6">
      {/* Upcoming Scheduled Matches */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight">
            Upcoming &amp; Scheduled Matches ({data.matches.length})
          </h2>
          <Link
            href="/discover"
            className="text-xs font-semibold text-court hover:underline"
          >
            + Find opponent
          </Link>
        </div>

        {data.matches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-6 text-center text-xs text-muted-foreground">
            No scheduled matches yet. Send a challenge from Discover or accept an open
            match to schedule one.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.matches.map((m) => (
              <article
                key={m.id}
                className="rounded-2xl border border-border bg-surface p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-court-soft px-2.5 py-0.5 text-[11px] font-semibold text-court-strong capitalize">
                    {m.status.replaceAll("_", " ")} · {m.match_type}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    vs {m.opponent_rating} Elo
                  </span>
                </div>
                <p className="text-sm font-bold">
                  vs{" "}
                  <Link
                    href={`/players/${m.opponent_slug || m.opponent_id}`}
                    className="hover:text-court"
                  >
                    {m.opponent_name}
                  </Link>
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-court" aria-hidden="true" />
                  <span>{formatSLTime(m.scheduled_at)}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {m.venue_snapshot?.venue_name ?? "Colombo venue"} ·{" "}
                  <span className="text-foreground/70">External court booking</span>
                </p>
                <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Scoring: {m.scoring_profile_id.replace("badminton_", "")}</span>
                  <span className="text-court font-medium">
                    Score recording in Phase 3
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Incoming Invitations */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold tracking-tight">
          Incoming Challenge Invitations ({activeIncoming.length})
        </h2>
        {activeIncoming.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-5 text-xs text-muted-foreground">
            No pending incoming challenges.
          </p>
        ) : (
          <div className="space-y-3">
            {activeIncoming.map((ch) => (
              <article
                key={ch.id}
                className="rounded-2xl border border-court/30 bg-surface p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold">
                      From{" "}
                      <Link
                        href={`/players/${ch.challenger_slug}`}
                        className="hover:text-court"
                      >
                        {ch.challenger_name}
                      </Link>{" "}
                      <span className="font-normal text-xs text-muted-foreground tabular-nums">
                        ({ch.challenger_rating} Elo)
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatSLTime(ch.proposed_at)} · {ch.venue_name}
                    </p>
                  </div>
                  <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold capitalize">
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
            ))}
          </div>
        )}
      </section>

      {/* Outgoing Invitations */}
      {activeOutgoing.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-base font-semibold tracking-tight">
            Sent &amp; Open Invitations ({activeOutgoing.length})
          </h2>
          <div className="space-y-3">
            {activeOutgoing.map((ch) => (
              <article
                key={ch.id}
                className="rounded-2xl border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    {ch.mode === "open"
                      ? `Open ${ch.match_type} match`
                      : `To ${ch.opponent_name || "Opponent"} (${ch.opponent_rating} Elo)`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatSLTime(ch.proposed_at)} · {ch.venue_name} ·{" "}
                    <span className="capitalize font-medium">{ch.status}</span>
                  </p>
                </div>
                <ChallengeResponseControls
                  challengeId={ch.id}
                  canRespond={ch.can_respond}
                  canCancel={ch.can_cancel}
                  mode={ch.mode}
                />
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

async function ScoringProfilesSection() {
  const config = await getBadmintonConfig();
  if (!config) return null;

  return (
    <section className="space-y-3 pt-4 border-t border-border">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight flex items-center gap-2">
          <Scale className="h-4.5 w-4.5 text-court" aria-hidden="true" />
          <span>Configured Badminton Scoring Profiles</span>
        </h2>
        <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
          {config.cached ? "Redis Cached" : "Postgres"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {config.scoring_profiles.map((profile) => (
          <article
            key={profile.id}
            className="rounded-2xl border border-border bg-surface p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{profile.name}</h3>
                {profile.is_default ? (
                  <span className="rounded-full bg-court-soft px-2 py-0.5 text-[11px] font-medium text-court-strong">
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
                <dd className="font-semibold tabular-nums">
                  {profile.rules.points_per_game} / {profile.rules.max_score_cap}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Ranked Pool</dt>
                <dd className="font-semibold">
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

export default function MatchesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Matches</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Accept challenges, propose alternative court times, and track scheduled games.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs text-court font-medium">
          <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mutual confirmation required for all ranked results</span>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="space-y-3">
            <div className="h-28 rounded-2xl border border-border bg-surface animate-pulse" />
            <div className="h-28 rounded-2xl border border-border bg-surface animate-pulse" />
          </div>
        }
      >
        <MyMatchesBoard />
      </Suspense>

      <Suspense fallback={null}>
        <ScoringProfilesSection />
      </Suspense>
    </div>
  );
}
