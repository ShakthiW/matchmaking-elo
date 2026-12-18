import { Suspense } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { RatingChart } from "@/components/profile/rating-chart";
import {
  RankTierBadge,
  getTierProgress,
} from "@/components/ui/rank-tier-badge";
import { HomeHeroSkeleton } from "@/components/ui/skeletons";
import { getHomeDashboard } from "@/lib/api/leaderboards";
import { getMyChallengesAndMatches } from "@/lib/api/matchmaking";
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
      <div className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Starting Elo Pool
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
          {defaultScoring?.name ?? "BWF 3×15 (2027)"}
        </p>
        <p className="text-xs text-muted-foreground">
          {config
            ? `${config.scoring_profiles.length} configurable profiles (3×15 & 3×21)`
            : "Versioned 3×15 & 3×21 profiles"}
        </p>
      </div>

      <div className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Colombo Venues Ready
          </p>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-trophy-soft text-trophy">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="text-2xl font-black tabular-nums">
          {venueData?.total ?? 15}
        </p>
        <p className="text-xs text-muted-foreground">
          Curated public &amp; club halls{" "}
          {venueData?.cached ? "· Redis cached" : "· Postgres seeded"}
        </p>
      </div>
    </section>
  );
}

async function PlayerDashboardHero() {
  const [session, home, myActivity] = await Promise.all([
    getCurrentSession(),
    getHomeDashboard(),
    getMyChallengesAndMatches(),
  ]);

  const rating = home?.rating ?? session?.singles_rating;
  const doublesRating = home?.doubles_rating ?? session?.doubles_rating;
  const profile = home?.profile ?? session?.profile;
  const currentElo = rating?.current_rating ?? 1200;
  const doublesElo = doublesRating?.current_rating ?? 1200;
  const lifetimeDelta = currentElo - 1200;
  const nextMatch = home?.next_match;
  const { tier, pct, remaining } = getTierProgress(currentElo);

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
      <section className="grid gap-4 md:grid-cols-12">
        {/* Card 1: Floodlit Stadium Hero Elo Card */}
        <div className="md:col-span-7 rally-hero rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <RankTierBadge rating={currentElo} onHero />
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-hero-fg">
                  <ShieldCheck className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
                  <span className="capitalize">{rating?.status ?? "provisional"}</span> ·{" "}
                  {rating?.confirmed_matches ?? 0}/10
                </span>
              </div>
              <span className="text-xs font-medium text-hero-muted">
                {profile ? `${profile.city} · Singles` : "Badminton Singles"}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-5xl font-black tracking-tight tabular-nums text-hero-fg">
                {currentElo.toLocaleString()}
              </span>
              <span className="text-sm font-semibold text-hero-muted">
                {profile ? `${profile.display_name}'s Elo` : "Starting Elo"}
              </span>
              {session && (rating?.confirmed_matches ?? 0) > 0 ? (
                <span
                  className={`rounded-lg px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                    lifetimeDelta >= 0
                      ? "bg-volt text-volt-fg"
                      : "bg-smash text-smash-fg"
                  }`}
                >
                  {lifetimeDelta >= 0 ? `+${lifetimeDelta}` : lifetimeDelta} Elo
                </span>
              ) : null}
            </div>

            {/* Tier Progress Bar */}
            {tier.nextElo ? (
              <div className="mt-4 max-w-md space-y-1.5">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      background:
                        "linear-gradient(90deg, var(--volt) 0%, var(--trophy) 100%)",
                    }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-medium text-hero-muted tabular-nums">
                  <span>{tier.minElo.toLocaleString()}</span>
                  <span>
                    {remaining} Elo to <strong className="text-hero-fg">{tier.nextName}</strong>
                  </span>
                  <span>{tier.nextElo.toLocaleString()}</span>
                </div>
              </div>
            ) : null}

            {!session ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="text-xs text-hero-muted">
                  Create your 18+ player profile to climb the Colombo badminton ladder.
                </p>
                <div className="flex gap-2">
                  <Link
                    href="/register"
                    className="btn-tactile-volt rounded-xl px-4 py-2 text-xs font-extrabold"
                  >
                    Create Account
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-hero-fg hover:bg-white/15 transition-colors"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            ) : !session.onboarding_done ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="text-xs text-hero-muted">
                  Finish 60-second onboarding to unlock Colombo matchmaking.
                </p>
                <Link
                  href="/onboarding"
                  className="btn-tactile-volt rounded-xl px-4 py-2 text-xs font-extrabold"
                >
                  Complete Onboarding
                </Link>
              </div>
            ) : (
              <p className="mt-3 text-xs text-hero-muted max-w-md">
                Peak{" "}
                <strong className="text-hero-fg tabular-nums">
                  {rating?.highest_rating.toLocaleString() ?? "1,200"}
                </strong>{" "}
                · Record{" "}
                <strong className="text-hero-fg tabular-nums">
                  {rating?.wins ?? 0}W–{rating?.losses ?? 0}L
                </strong>{" "}
                · Reliability{" "}
                <strong className="text-volt tabular-nums">
                  {profile?.reliability_score ?? 100}%
                </strong>
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15">
            <div>
              <p className="text-xs text-hero-muted">
                {profile?.city || "Colombo"} Singles
              </p>
              <p className="mt-0.5 text-xl font-black tabular-nums text-hero-fg">
                {home?.city_rank ? `#${home.city_rank}` : "Unranked"}
              </p>
            </div>
            <div>
              <p className="text-xs text-hero-muted">National Singles</p>
              <p className="mt-0.5 text-xl font-black tabular-nums text-hero-fg">
                {home?.national_rank ? `#${home.national_rank}` : "Unranked"}
              </p>
            </div>
            <Link href="/ranks?format=badminton_doubles" className="group">
              <p className="text-xs text-hero-muted group-hover:text-volt transition-colors">
                Doubles Elo →
              </p>
              <p className="mt-0.5 text-xl font-black tabular-nums text-volt">
                {doublesElo.toLocaleString()}
              </p>
            </Link>
          </div>
        </div>

        {/* Card 2: Live Upcoming Match or Quick Actions */}
        <div className="md:col-span-5 rally-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-sm font-bold">
              <span className="flex items-center gap-2">
                <CalendarClock className="h-4.5 w-4.5 text-court" aria-hidden="true" />
                <span>Next On Court</span>
              </span>
              {nextMatch ? (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    nextMatch.status === "awaiting_confirmation"
                      ? "bg-smash-soft text-smash"
                      : "bg-court-soft text-court-strong"
                  }`}
                >
                  {nextMatch.status.replaceAll("_", " ")}
                </span>
              ) : null}
            </div>

            {nextMatch ? (
              <Link
                href={`/matches/${nextMatch.id}`}
                className="mt-4 block rounded-2xl border border-court/35 bg-court-soft/50 p-4 hover:border-court transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold truncate">
                    vs {nextMatch.opponent_name}{" "}
                    <span className="font-semibold text-xs text-muted-foreground tabular-nums">
                      ({nextMatch.opponent_elo} Elo)
                    </span>
                  </p>
                  {nextMatch.format_id === "badminton_doubles" ? (
                    <span className="shrink-0 rounded-full bg-court text-court-fg px-2 py-0.5 text-[10px] font-extrabold uppercase">
                      2v2
                    </span>
                  ) : null}
                </div>
                {nextMatch.partner_name ? (
                  <p className="text-xs font-semibold text-court-strong">
                    Partner: {nextMatch.partner_name}
                  </p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {formatSLTime(nextMatch.scheduled_at)}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {nextMatch.venue_snapshot?.venue_name ?? "Colombo court"}
                </p>
                <span className="inline-block pt-1 text-xs font-extrabold text-court-strong">
                  {nextMatch.status === "awaiting_confirmation"
                    ? "Review & Confirm Score →"
                    : "Open Match & Score →"}
                </span>
              </Link>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-border bg-surface-muted/60 p-4 space-y-1">
                <p className="text-sm font-bold">No scheduled matches yet</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Challenge a nearby Colombo opponent, join a group session poll, or post
                  an open singles request.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              href="/discover?tab=sessions"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2.5 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>Sessions</span>
            </Link>
            <Link
              href="/ranks"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2.5 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <Trophy className="h-3.5 w-3.5 text-trophy" aria-hidden="true" />
              <span>Ranks</span>
            </Link>
            <Link
              href="/discover?tab=squads"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2.5 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-smash" aria-hidden="true" />
              <span>Squads</span>
            </Link>
            <Link
              href="/matches"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2.5 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <TrendingUp className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>Matches</span>
            </Link>
          </div>
        </div>
      </section>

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

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-court-strong">
            Fiero · Colombo Badminton Arena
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
        <PlayerDashboardHero />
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
        <PilotSnapshotCards />
      </Suspense>
    </div>
  );
}
