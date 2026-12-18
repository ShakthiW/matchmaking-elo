import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Trophy,
  AlertCircle,
} from "lucide-react";
import { RatingChart } from "@/components/profile/rating-chart";
import { getHomeDashboard } from "@/lib/api/leaderboards";
import {
  getBackendHealth,
  getBadmintonConfig,
  getColomboVenues,
} from "@/lib/api/rally";
import { getCurrentSession } from "@/lib/auth/session";

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function LiveSystemStatus() {
  const health = await getBackendHealth();

  if (!health) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300">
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
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-court/25 bg-court-soft/60 px-3.5 py-2.5 text-xs">
      <div className="flex items-center gap-2 font-medium text-court-strong">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Go/Gin API connected ({health.env}) · Postgres{" "}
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

async function PilotSnapshotCards() {
  const [config, venueData] = await Promise.all([
    getBadmintonConfig(),
    getColomboVenues("Colombo"),
  ]);

  const singles = config?.formats.find((f) => f.code === "singles");
  const defaultScoring = config?.scoring_profiles.find((p) => p.is_default);

  return (
    <section
      aria-label="Colombo pilot configuration"
      className="grid gap-4 sm:grid-cols-3"
    >
      <div className="rounded-2xl border border-border bg-surface p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Starting Elo Pool
        </p>
        <p className="mt-2 text-2xl font-bold tabular-nums">
          {singles ? singles.elo_config.initial_rating.toLocaleString() : "1,200"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Provisional first {singles?.elo_config.provisional_matches ?? 10} matches · K{" "}
          {singles
            ? `${singles.elo_config.k_both_provisional}/${singles.elo_config.k_one_provisional}/${singles.elo_config.k_both_established}`
            : "40/32/24"}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Default Scoring Rule
        </p>
        <p className="mt-2 text-lg font-bold leading-snug">
          {defaultScoring?.name ?? "BWF 3×15 (2027)"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {config
            ? `${config.scoring_profiles.length} configurable profiles (3×15 & 3×21)`
            : "Versioned 3×15 & 3×21 profiles"}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Colombo Venues Ready
        </p>
        <p className="mt-2 text-2xl font-bold tabular-nums">
          {venueData?.total ?? 15}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Curated public &amp; club halls{" "}
          {venueData?.cached ? "· Redis cached" : "· Postgres seeded"}
        </p>
      </div>
    </section>
  );
}

async function PlayerDashboardHero() {
  const [session, home] = await Promise.all([
    getCurrentSession(),
    getHomeDashboard(),
  ]);

  const rating = home?.rating ?? session?.singles_rating;
  const profile = home?.profile ?? session?.profile;
  const lifetimeDelta = (rating?.current_rating ?? 1200) - 1200;
  const nextMatch = home?.next_match;

  return (
    <div className="space-y-4">
      <section className="grid gap-4 md:grid-cols-12">
        {/* Card 1: Current Rating + City & National Rank */}
        <div className="md:col-span-7 rounded-2xl border border-border bg-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
                <span className="capitalize">{rating?.status ?? "provisional"}</span> ·{" "}
                {rating?.confirmed_matches ?? 0}/10 Ranked
              </span>
              <span className="text-xs text-muted-foreground">
                {profile ? `${profile.city} · Singles` : "Badminton Singles"}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-5xl font-extrabold tracking-tight tabular-nums">
                {(rating?.current_rating ?? 1200).toLocaleString()}
              </span>
              <span className="text-sm font-medium text-court">
                {profile ? `${profile.display_name}'s Elo` : "Starting Elo"}
              </span>
              {session && (rating?.confirmed_matches ?? 0) > 0 ? (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                    lifetimeDelta >= 0
                      ? "bg-court-soft text-court-strong"
                      : "bg-red-500/10 text-red-600 dark:text-red-400"
                  }`}
                >
                  {lifetimeDelta >= 0 ? `+${lifetimeDelta}` : lifetimeDelta}
                </span>
              ) : null}
            </div>

            {!session ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="text-xs text-muted-foreground">
                  Sign in or create your 18+ player profile to start earning Elo.
                </p>
                <div className="flex gap-2">
                  <Link
                    href="/register"
                    className="rounded-lg bg-court px-3 py-1.5 text-xs font-semibold text-white hover:bg-court-strong"
                  >
                    Create Account
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface-muted"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            ) : !session.onboarding_done ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="text-xs text-muted-foreground">
                  Finish 60-second onboarding to unlock Colombo matchmaking.
                </p>
                <Link
                  href="/onboarding"
                  className="rounded-lg bg-court px-3 py-1.5 text-xs font-semibold text-white hover:bg-court-strong"
                >
                  Complete Onboarding
                </Link>
              </div>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground max-w-md">
                Peak Elo{" "}
                <strong className="text-foreground tabular-nums">
                  {rating?.highest_rating.toLocaleString() ?? "1,200"}
                </strong>{" "}
                · Record{" "}
                <strong className="text-foreground tabular-nums">
                  {rating?.wins ?? 0}–{rating?.losses ?? 0}
                </strong>{" "}
                · Reliability{" "}
                <strong className="text-court tabular-nums">
                  {profile?.reliability_score ?? 100}%
                </strong>
              </p>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 pt-5 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground">
                {profile?.city || "Colombo"} Rank
              </p>
              <p className="mt-0.5 text-lg font-bold tabular-nums">
                {home?.city_rank ? `#${home.city_rank}` : "Unranked"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">National Rank (SL)</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums">
                {home?.national_rank ? `#${home.national_rank}` : "Unranked"}
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Live Upcoming Match or Quick Actions */}
        <div className="md:col-span-5 rounded-2xl border border-border bg-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-sm font-semibold">
              <span className="flex items-center gap-2">
                <CalendarClock className="h-4.5 w-4.5 text-court" aria-hidden="true" />
                <span>Upcoming Match</span>
              </span>
              {nextMatch ? (
                <span className="rounded-full bg-court-soft px-2 py-0.5 text-[10px] font-semibold uppercase text-court-strong">
                  {nextMatch.status.replaceAll("_", " ")}
                </span>
              ) : null}
            </div>

            {nextMatch ? (
              <Link
                href={`/matches/${nextMatch.id}`}
                className="mt-4 block rounded-xl border border-court/30 bg-court-soft/40 p-4 hover:border-court transition-colors space-y-1.5"
              >
                <p className="text-sm font-bold">
                  vs {nextMatch.opponent_name}{" "}
                  <span className="font-normal text-xs text-muted-foreground tabular-nums">
                    ({nextMatch.opponent_elo} Elo)
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatSLTime(nextMatch.scheduled_at)}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {nextMatch.venue_snapshot?.venue_name ?? "Colombo court"}
                </p>
                <span className="inline-block pt-1 text-xs font-semibold text-court">
                  {nextMatch.status === "awaiting_confirmation"
                    ? "Review & Confirm Score →"
                    : "Open Match & Score →"}
                </span>
              </Link>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-border bg-surface-muted/60 p-4">
                <p className="text-sm font-medium">No scheduled matches yet</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Challenge a nearby Colombo opponent, join a group session poll, or post
                  an open match.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/discover?tab=sessions"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-medium hover:bg-border/50 transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              Group Sessions
            </Link>
            <Link
              href="/ranks"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-medium hover:bg-border/50 transition-colors"
            >
              <Trophy className="h-3.5 w-3.5 text-accent-amber" aria-hidden="true" />
              Leaderboards
            </Link>
            <Link
              href="/matches"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs font-medium hover:bg-border/50 transition-colors"
            >
              <TrendingUp className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              All Matches
            </Link>
          </div>
        </div>
      </section>

      {home && home.rating_points.length > 0 ? (
        <RatingChart
          currentRating={rating?.current_rating ?? 1200}
          points={home.rating_points}
          compact
        />
      ) : null}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-court">
            Project Rally · Colombo Badminton
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Find your opponent. Earn your rank.
          </h1>
        </div>
        <Link
          href="/discover"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-court px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-court-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Find an opponent</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="h-10 rounded-xl border border-border bg-surface-muted animate-pulse" />
        }
      >
        <LiveSystemStatus />
      </Suspense>

      <Suspense
        fallback={
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-7 h-60 rounded-2xl border border-border bg-surface animate-pulse" />
            <div className="md:col-span-5 h-60 rounded-2xl border border-border bg-surface animate-pulse" />
          </div>
        }
      >
        <PlayerDashboardHero />
      </Suspense>

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 rounded-2xl border border-border bg-surface animate-pulse"
              />
            ))}
          </div>
        }
      >
        <PilotSnapshotCards />
      </Suspense>
    </div>
  );
}
