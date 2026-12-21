import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BellRing, Compass, QrCode } from "lucide-react";
import { HomeSportHub } from "@/components/home/home-sport-hub";
import { RatingChart } from "@/components/profile/rating-chart";
import { HomeHeroSkeleton } from "@/components/ui/skeletons";
import { getHomeDashboard } from "@/lib/api/leaderboards";
import { getMyChallengesAndMatches } from "@/lib/api/matchmaking";
import { requireSession, resolveActiveSport } from "@/lib/auth/session";
import { normalizeSportId } from "@/lib/sports";

export const metadata: Metadata = {
  title: "Home",
};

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
            Fiero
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
          <Link
            href="/challenges/quick"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-extrabold hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span>Quick challenge</span>
          </Link>
        </div>
      </div>

      <Suspense fallback={<HomeHeroSkeleton />}>
        <PlayerDashboardHero searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}

