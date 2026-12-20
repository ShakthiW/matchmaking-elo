import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Compass,
  MapPin,
  Swords,
  Trophy,
} from "lucide-react";
import { HomeSportHub } from "@/components/home/home-sport-hub";
import { RatingChart } from "@/components/profile/rating-chart";
import { HomeHeroSkeleton } from "@/components/ui/skeletons";
import { getHomeDashboard } from "@/lib/api/leaderboards";
import { getMyChallengesAndMatches } from "@/lib/api/matchmaking";
import {
  getBackendHealth,
  getColomboVenues,
  getSportConfig,
} from "@/lib/api/rally";
import { requireSession, resolveActiveSport } from "@/lib/auth/session";
import { getSportMeta, normalizeSportId } from "@/lib/sports";

export const metadata: Metadata = {
  title: "Home",
};

async function LiveSystemStatus() {
  const health = await getBackendHealth();

  if (!health) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-smash/30 bg-smash-soft px-3.5 py-2.5 text-xs text-smash">
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Go API offline at <code className="font-mono">localhost:8080</code> — start{" "}
          <code className="font-mono">make dev</code> in{" "}
          <code className="font-mono">game-elo-backend</code>.
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-court/25 bg-court-soft/60 px-3.5 py-2 text-xs">
      <div className="flex items-center gap-2 font-semibold text-court-strong">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Live Arena API ({health.env}) · Postgres{" "}
          <span className="tabular-nums">{health.checks.postgres.latency_ms}ms</span> ·
          Redis <span className="tabular-nums">{health.checks.redis.latency_ms}ms</span>
        </span>
      </div>
      <span className="font-mono text-[11px] text-muted-foreground">
        v{health.version}
      </span>
    </div>
  );
}

async function PilotSnapshotCards({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ sport?: string }>;
}) {
  const [sp, session] = await Promise.all([searchParamsPromise, requireSession()]);
  const globalSport = await resolveActiveSport(session);
  const activeSport = normalizeSportId(sp.sport ?? globalSport);
  const activeSportMeta = getSportMeta(activeSport);

  const [config, venueData] = await Promise.all([
    getSportConfig(activeSport),
    getColomboVenues("Colombo", activeSport),
  ]);

  const singles = config?.formats.find((f) => f.code === "singles");
  const defaultScoring = config?.scoring_profiles.find((p) => p.is_default);

  return (
    <section
      aria-label={`${activeSportMeta.name} configuration`}
      className="grid gap-4 sm:grid-cols-3"
    >
      <div className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Starting {activeSportMeta.name} rating
          </p>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-court-soft text-court-strong">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="text-2xl font-black tabular-nums">
          {singles ? singles.elo_config.initial_rating.toLocaleString() : "1,200"}
        </p>
        <p className="text-xs text-muted-foreground">
          Provisional first {singles?.elo_config.provisional_matches ?? 10} matches · K{" "}
          {singles
            ? `${singles.elo_config.k_both_provisional}/${singles.elo_config.k_one_provisional}/${singles.elo_config.k_both_established}`
            : "40/32/24"}
        </p>
      </div>

      <div className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Default Scoring Rule
          </p>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-smash-soft text-smash">
            <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="text-lg font-extrabold leading-snug">
          {defaultScoring?.name ?? "Official Ranked"}
        </p>
        <p className="text-xs text-muted-foreground">
          {config
            ? `${config.scoring_profiles.length} configurable ${activeSportMeta.name} profiles`
            : "Official & casual profiles"}
        </p>
      </div>

      <div className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Colombo {activeSportMeta.name} Courts
          </p>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-trophy-soft text-trophy">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="text-2xl font-black tabular-nums">
          {venueData?.total ?? 0}
        </p>
        <p className="text-xs text-muted-foreground">
          Curated {activeSportMeta.name.toLowerCase()} halls &amp; clubs{" "}
          {venueData?.cached ? "· Redis cached" : "· Postgres seeded"}
        </p>
      </div>
    </section>
  );
}

async function PlayerDashboardHero({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ sport?: string }>;
}) {
  const [sp, session] = await Promise.all([
    searchParamsPromise,
    requireSession(),
  ]);
  const globalSport = await resolveActiveSport(session);
  const activeSport = normalizeSportId(sp.sport ?? globalSport);

  const [home, myActivity] = await Promise.all([
    getHomeDashboard(activeSport),
    getMyChallengesAndMatches(activeSport),
  ]);

  const rating = home?.rating ?? session?.singles_rating;
  const profile = home?.profile ?? session?.profile;
  const currentElo = rating?.current_rating ?? 1200;

  const preferredSports = (
    profile?.preferred_sports && profile.preferred_sports.length > 0
      ? profile.preferred_sports
      : ["badminton"]
  ).map((s) => normalizeSportId(s));
  const defaultSport = normalizeSportId(
    profile?.default_sport ?? preferredSports[0] ?? "badminton"
  );

  const pendingIncoming =
    myActivity?.incoming.filter(
      (c) => (c.status === "proposed" || c.status === "countered") && c.can_respond
    ) ?? [];
  const pendingConfirm =
    myActivity?.matches.filter((m) => m.status === "awaiting_confirmation") ?? [];

  return (
    <div className="space-y-4">
      {pendingConfirm.length > 0 || pendingIncoming.length > 0 ? (
        <section
          aria-label="Action needed"
          className="rounded-2xl border border-smash/40 bg-smash-soft px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2.5 text-smash font-bold">
            <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {pendingConfirm.length > 0
                ? `${pendingConfirm.length} submitted ${pendingConfirm.length === 1 ? "score awaits" : "scores await"} confirmation`
                : `${pendingIncoming.length} incoming match ${pendingIncoming.length === 1 ? "challenge" : "challenges"} waiting for your reply`}
            </span>
          </div>
          <Link
            href={
              pendingConfirm.length > 0
                ? `/matches/${pendingConfirm[0].id}`
                : "/matches?tab=invitations"
            }
            className="btn-tactile-smash inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-extrabold"
          >
            <span>
              {pendingConfirm.length > 0 ? "Review & Confirm" : "Respond Now"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      ) : null}

      <HomeSportHub
        key={activeSport}
        activeSport={activeSport}
        defaultSport={defaultSport}
        preferredSports={preferredSports}
        sportSummaries={home?.sport_summaries ?? []}
        displayName={profile?.display_name ?? ""}
        city={profile?.city ?? "Colombo"}
        reliabilityScore={profile?.reliability_score ?? 100}
        onboardingDone={session.onboarding_done}
        nextMatch={home?.next_match}
      />

      {home && home.rating_points.length > 0 ? (
        <RatingChart
          currentRating={currentElo}
          points={home.rating_points}
          compact
        />
      ) : null}
    </div>
  );
}

export default function AppHomePage({
  searchParams,
}: {
  searchParams: Promise<{ sport?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-court-strong">
            Fiero · Multi-Sport Racquet Arena
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            Find your opponent. Earn your rank.
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/discover"
            className="btn-tactile-court inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Find an opponent</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <Suspense fallback={<div className="skeleton-box h-10 rounded-xl" />}>
        <LiveSystemStatus />
      </Suspense>

      <Suspense fallback={<HomeHeroSkeleton />}>
        <PlayerDashboardHero searchParamsPromise={searchParams} />
      </Suspense>

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rally-card rounded-2xl p-5 space-y-3">
                <div className="skeleton-box h-3.5 w-28 rounded" />
                <div className="skeleton-box h-7 w-24 rounded-lg" />
                <div className="skeleton-box h-3 w-40 rounded" />
              </div>
            ))}
          </div>
        }
      >
        <PilotSnapshotCards searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}

