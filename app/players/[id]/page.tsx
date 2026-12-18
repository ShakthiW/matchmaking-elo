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
import { getPlayerHistory } from "@/lib/api/leaderboards";
import { getPublicPlayerProfile } from "@/lib/auth/session";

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
  const { id } = await paramsPromise;
  const result = await getPublicPlayerProfile(id);

  if (result.state === "blocked") {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <Ban className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold">Profile unavailable</h1>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          {result.message}
        </p>
        <Link
          href="/discover"
          className="inline-block rounded-xl bg-surface-muted px-4 py-2 text-xs font-semibold"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  if (result.state === "private" || result.state === "players_only") {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <Lock className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold">
          {result.state === "players_only" ? "Sign in required" : "Private player profile"}
        </h1>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          {result.message}
        </p>
        {result.state === "players_only" ? (
          <Link
            href="/login"
            className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
          >
            Sign in
          </Link>
        ) : null}
      </div>
    );
  }

  if (result.state === "not_found") {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <UserX className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-semibold">Player not found</h1>
        <p className="text-xs text-muted-foreground">{result.message}</p>
        <Link
          href="/discover"
          className="inline-block rounded-xl bg-surface-muted px-4 py-2 text-xs font-semibold"
        >
          Browse Colombo Players
        </Link>
      </div>
    );
  }

  const { profile, rating, viewer } = result.data;
  const history = await getPlayerHistory(profile.user_id);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-court text-white font-bold text-xl">
            {initials(profile.display_name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">
                {profile.display_name}
              </h1>
              <span className="rounded-full bg-court-soft px-2.5 py-0.5 text-[11px] font-medium text-court-strong capitalize">
                {rating.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>
                {profile.city} · {profile.district} ·{" "}
                <span className="capitalize">{profile.experience_category}</span>
              </span>
            </p>
            {profile.bio ? (
              <p className="mt-1.5 text-xs text-foreground/80 max-w-lg">{profile.bio}</p>
            ) : null}
          </div>
        </div>

        {viewer.is_self ? (
          <Link
            href="/profile"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs font-semibold"
          >
            Edit my profile
          </Link>
        ) : (
          <Link
            href={`/challenges/new?opponent=${encodeURIComponent(profile.user_id)}&name=${encodeURIComponent(profile.display_name)}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-court px-5 py-2.5 text-sm font-semibold text-white hover:bg-court-strong transition-colors"
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            <span>Challenge player</span>
          </Link>
        )}
      </div>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Singles Elo</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {rating.current_rating.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Record (W–L)</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {rating.wins}–{rating.losses}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {rating.win_percentage ?? 0}% win rate
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Ranked Matches</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {rating.confirmed_matches}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Reliability</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-court">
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
        <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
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
                      className={`inline-flex h-6 w-6 items-center justify-center rounded font-bold ${
                        m.result === "W"
                          ? "bg-court-soft text-court-strong"
                          : "bg-red-500/10 text-red-600 dark:text-red-400"
                      }`}
                    >
                      {m.result}
                    </span>
                    <span className="font-semibold">vs {m.opponent_name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      ({m.score_line})
                    </span>
                  </div>
                  {m.rating_delta !== null && m.rating_delta !== undefined ? (
                    <span
                      className={`font-bold tabular-nums ${
                        m.rating_delta >= 0
                          ? "text-court"
                          : "text-red-600 dark:text-red-400"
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
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-semibold">Preferred Colombo Playing Zones</h2>
        <div className="flex flex-wrap gap-1.5">
          {profile.playing_areas.map((area) => (
            <span
              key={area.code}
              className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium"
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
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-32 rounded-2xl border border-border bg-surface animate-pulse" />
          <div className="h-24 rounded-2xl border border-border bg-surface animate-pulse" />
        </div>
      }
    >
      <PublicPlayerView paramsPromise={params} />
    </Suspense>
  );
}

