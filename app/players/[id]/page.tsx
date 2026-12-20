import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Ban,
  History,
  Lock,
  MapPin,
  ShieldCheck,
  Swords,
  UserX,
} from "lucide-react";
import { RatingChart } from "@/components/profile/rating-chart";
import { SafetyActions } from "@/components/profile/safety-actions";
import { RankTierBadge } from "@/components/ui/rank-tier-badge";
import { ProfileSkeleton } from "@/components/ui/skeletons";
import { getPlayerHistory } from "@/lib/api/leaderboards";
import { getPublicPlayerProfile, requireSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Player Profile",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

async function PublicPlayerView({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const [, { id }] = await Promise.all([requireSession(), paramsPromise]);
  const result = await getPublicPlayerProfile(id);

  if (result.state === "blocked") {
    return (
      <div className="rally-card rounded-2xl p-10 text-center space-y-3">
        <Ban className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-bold">Profile unavailable</h1>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          {result.message}
        </p>
        <Link
          href="/discover"
          className="inline-block rounded-xl bg-surface-muted px-4 py-2 text-xs font-bold"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  if (result.state === "private" || result.state === "players_only") {
    return (
      <div className="rally-card rounded-2xl p-10 text-center space-y-3">
        <Lock className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-bold">
          {result.state === "players_only" ? "Sign in required" : "Private player profile"}
        </h1>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          {result.message}
        </p>
        {result.state === "players_only" ? (
          <Link
            href="/login"
            className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold"
          >
            Sign in
          </Link>
        ) : null}
      </div>
    );
  }

  if (result.state === "not_found") {
    return (
      <div className="rally-card rounded-2xl p-10 text-center space-y-3">
        <UserX className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-bold">Player not found</h1>
        <p className="text-xs text-muted-foreground">{result.message}</p>
        <Link
          href="/discover"
          className="inline-block rounded-xl bg-surface-muted px-4 py-2 text-xs font-bold"
        >
          Browse Colombo Players
        </Link>
      </div>
    );
  }

  const { profile, rating, doubles_rating: doublesRating, viewer } = result.data;
  const history = await getPlayerHistory(profile.user_id);

  return (
    <div className="space-y-6">
      <div className="rally-hero rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-volt text-volt-fg font-black text-xl">
            {initials(profile.display_name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-hero-fg">
                {profile.display_name}
              </h1>
              <RankTierBadge rating={rating.current_rating} compact onHero />
              <span className="rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-hero-fg capitalize">
                {rating.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-hero-muted flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
              <span>
                {profile.city} · {profile.district} ·{" "}
                <span className="capitalize">{profile.experience_category}</span>
              </span>
            </p>
            {profile.bio ? (
              <p className="mt-1.5 text-xs text-hero-fg/90 max-w-lg">{profile.bio}</p>
            ) : null}
          </div>
        </div>

        {viewer.is_self ? (
          <Link
            href="/profile"
            className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-hero-fg hover:bg-white/15"
          >
            Edit my profile
          </Link>
        ) : (
          <Link
            href={`/challenges/new?opponent=${encodeURIComponent(profile.user_id)}&name=${encodeURIComponent(profile.display_name)}`}
            className="btn-tactile-volt inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold"
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            <span>Challenge player</span>
          </Link>
        )}
      </div>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rally-card rounded-2xl p-4">
          <p className="text-xs font-semibold text-muted-foreground">Singles rating</p>
          <p className="mt-1 text-2xl font-black tabular-nums">
            {rating.current_rating.toLocaleString()}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {rating.wins}W–{rating.losses}L ({rating.win_percentage ?? 0}%)
          </p>
        </div>
        <div className="rally-card rounded-2xl p-4">
          <p className="text-xs font-semibold text-muted-foreground">Doubles rating</p>
          <p className="mt-1 text-2xl font-black tabular-nums text-court-strong">
            {(doublesRating?.current_rating ?? 1200).toLocaleString()}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {doublesRating?.wins ?? 0}W–{doublesRating?.losses ?? 0}L (
            {doublesRating?.confirmed_matches ?? 0} matches)
          </p>
        </div>
        <div className="rally-card rounded-2xl p-4">
          <p className="text-xs font-semibold text-muted-foreground">Ranked Matches</p>
          <p className="mt-1 text-2xl font-black tabular-nums">
            {rating.confirmed_matches + (doublesRating?.confirmed_matches ?? 0)}
          </p>
          <p className="text-[11px] text-muted-foreground">Singles + Doubles</p>
        </div>
        <div className="rally-card rounded-2xl p-4">
          <p className="text-xs font-semibold text-muted-foreground">Reliability</p>
          <p className="mt-1 text-2xl font-black tabular-nums text-court-strong">
            {profile.reliability_score}%
          </p>
        </div>
      </section>

      {/* Live Rating Progression Chart */}
      <RatingChart
        currentRating={rating.current_rating}
        points={history?.rating_progression ?? []}
      />

      {/* Confirmed Match History */}
      {history && history.recent_matches.length > 0 ? (
        <section className="rally-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <History className="h-4 w-4 text-court" aria-hidden="true" />
            <span>Recent Confirmed Matches</span>
          </h2>
          <ul className="divide-y divide-border">
            {history.recent_matches.slice(0, 8).map((m) => (
              <li key={m.match_id} className="py-2.5">
                <Link
                  href={`/matches/${m.match_id}`}
                  className="flex items-center justify-between gap-2 text-xs hover:opacity-80"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-black ${
                        m.result === "W"
                          ? "bg-court-soft text-court-strong"
                          : "bg-smash-soft text-smash"
                      }`}
                    >
                      {m.result}
                    </span>
                    <span className="font-bold">
                      {m.format_id === "badminton_doubles" ? "[2v2] " : ""}vs{" "}
                      {m.opponent_name}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      ({m.score_line})
                    </span>
                  </div>
                  {m.rating_delta !== null && m.rating_delta !== undefined ? (
                    <span
                      className={`font-extrabold tabular-nums ${
                        m.rating_delta >= 0 ? "text-court-strong" : "text-smash"
                      }`}
                    >
                      {m.rating_delta >= 0 ? `+${m.rating_delta}` : m.rating_delta}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Playing areas & verified note */}
      <div className="rally-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Preferred Colombo Playing Zones</h2>
        <div className="flex flex-wrap gap-1.5">
          {profile.playing_areas.map((area) => (
            <span
              key={area.code}
              className="rounded-full bg-court-soft px-3 py-1 text-xs font-bold text-court-strong"
            >
              {area.name}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 pt-1">
          <ShieldCheck className="h-3.5 w-3.5 text-court" aria-hidden="true" />
          <span>Approximate playing zones only — exact addresses are never shared.</span>
        </p>
      </div>

      {!viewer.is_self && viewer.can_challenge ? (
        <SafetyActions
          targetUserId={profile.user_id}
          displayName={profile.display_name}
        />
      ) : null}
    </div>
  );
}

export default function PublicPlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <PublicPlayerView paramsPromise={params} />
    </Suspense>
  );
}
