import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Ban,
  BarChart3,
  ExternalLink,
  History,
  LogIn,
  LogOut,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { ProfileSettingsForm } from "@/components/profile/profile-settings-form";
import { RatingChart } from "@/components/profile/rating-chart";
import { logoutAction, unblockPlayerAction } from "@/lib/actions/identity";
import { getPlayerHistory } from "@/lib/api/leaderboards";
import { getBlockedPlayers, getCurrentSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Profile",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function ProfileContent() {
  const [session, blockedData] = await Promise.all([
    getCurrentSession(),
    getBlockedPlayers(),
  ]);

  if (!session) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-court-soft text-court-strong font-bold text-lg">
          PR
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Your Competitive Identity</h1>
          <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
            Create an 18+ player account to start at 1,200 Provisional Elo, discover
            Colombo badminton opponents, and track your rating progression.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-court px-5 py-2.5 text-sm font-semibold text-white hover:bg-court-strong transition-colors"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Create 18+ Account</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-5 py-2.5 text-sm font-semibold hover:bg-border/50 transition-colors"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!session.onboarding_done || !session.profile) {
    return (
      <div className="rounded-2xl border border-court/30 bg-surface p-8 text-center space-y-4">
        <h1 className="text-xl font-bold">Finish setting up your player profile</h1>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Signed in as <strong className="text-foreground">{session.user.email}</strong>.
          Pick your Colombo playing areas and skill tier to unlock matchmaking.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/onboarding"
            className="rounded-xl bg-court px-5 py-2.5 text-sm font-semibold text-white hover:bg-court-strong"
          >
            Continue Onboarding
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-xl border border-border px-4 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    );
  }

  const { profile, singles_rating: rating, user } = session;
  const history = await getPlayerHistory(profile.user_id);

  const winPct =
    rating && rating.confirmed_matches > 0
      ? ((rating.wins / rating.confirmed_matches) * 100).toFixed(1)
      : "0.0";
  const isAdmin = user.role === "admin" || user.role === "moderator";

  return (
    <div className="space-y-6">
      {/* Header Overview Card */}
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
                {rating?.status ?? "provisional"}
              </span>
              {history?.ranks.city_rank ? (
                <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
                  #{history.ranks.city_rank} {history.ranks.city}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>
                {profile.city} · {profile.district} District ·{" "}
                <span className="capitalize">{profile.experience_category}</span>
              </span>
            </p>
            {profile.bio ? (
              <p className="mt-1.5 text-xs text-foreground/80 max-w-lg">
                {profile.bio}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          ) : null}
          <Link
            href={`/players/${profile.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs font-medium hover:bg-border/50 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public card</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>

      {/* Statistics Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Singles Elo</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {rating?.current_rating.toLocaleString() ?? "1,200"}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            Peak {rating?.highest_rating.toLocaleString() ?? "1,200"}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Record (W–L)</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {rating?.wins ?? 0}–{rating?.losses ?? 0}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {winPct}% win rate
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">National Rank</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {history?.ranks.national_rank ? `#${history.ranks.national_rank}` : "—"}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {rating?.confirmed_matches ?? 0} ranked{" "}
            {(rating?.confirmed_matches ?? 0) === 1 ? "match" : "matches"}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Reliability</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-court">
            {profile.reliability_score}%
          </p>
          <p className="text-[11px] text-muted-foreground">Session show-up rate</p>
        </div>
      </section>

      {/* Live SVG Rating Progression Chart */}
      <RatingChart
        currentRating={rating?.current_rating ?? 1200}
        points={history?.rating_progression ?? []}
      />

      {/* Playing Zones + Live Match History */}
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-5 rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-court" aria-hidden="true" />
            <span>Playing Zones &amp; Availability</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {profile.playing_areas.map((a) => (
              <span
                key={a.code}
                className="rounded-full bg-court-soft px-2.5 py-1 text-xs font-medium text-court-strong"
              >
                {a.name}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.availability.map((slot) => (
              <span
                key={slot}
                className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] text-muted-foreground capitalize"
              >
                {slot.replaceAll("_", " ")}
              </span>
            ))}
          </div>
          <div className="pt-2 border-t border-border inline-flex items-center gap-1.5 text-xs text-court font-medium">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDPA 18+ Verified Account</span>
          </div>
        </div>

        <div className="md:col-span-7 rounded-2xl border border-border bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <History className="h-4 w-4 text-court" aria-hidden="true" />
              <span>Confirmed Match History ({history?.recent_matches.length ?? 0})</span>
            </h2>
            {history?.activity.avg_duration_minutes ? (
              <span className="text-[11px] text-muted-foreground tabular-nums">
                Avg {history.activity.avg_duration_minutes} min
              </span>
            ) : null}
          </div>

          {!history || history.recent_matches.length === 0 ? (
            <p className="text-xs text-muted-foreground py-3">
              No confirmed matches recorded yet. Record and confirm a match to build your
              verified match history.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {history.recent_matches.map((m) => (
                <li key={m.match_id} className="py-2.5">
                  <Link
                    href={`/matches/${m.match_id}`}
                    className="flex items-center justify-between gap-3 hover:opacity-85 transition-opacity"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          m.result === "W"
                            ? "bg-court-soft text-court-strong"
                            : "bg-red-500/10 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {m.result}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          vs {m.opponent_name}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {m.score_line} · {formatDate(m.played_at)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {m.rating_delta !== null && m.rating_delta !== undefined ? (
                        <span
                          className={`text-xs font-bold tabular-nums ${
                            m.rating_delta >= 0
                              ? "text-court"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {m.rating_delta >= 0 ? `+${m.rating_delta}` : m.rating_delta}
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground capitalize">
                          {m.match_type}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Privacy & Preferences */}
      <ProfileSettingsForm
        key={profile.user_id}
        slug={profile.slug}
        bio={profile.bio}
        visibility={profile.privacy?.profile_visibility ?? "public"}
        matchTypePref={profile.match_type_pref}
        showCasualHistory={profile.privacy?.show_casual_history ?? false}
      />

      {/* Blocked Players Management */}
      {blockedData && blockedData.blocked.length > 0 ? (
        <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Ban className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>Blocked Players ({blockedData.total})</span>
          </h2>
          <ul className="divide-y divide-border">
            {blockedData.blocked.map((item) => (
              <li
                key={item.user_id}
                className="py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-medium">{item.display_name}</p>
                  <p className="text-muted-foreground">{item.city}</p>
                </div>
                <form action={unblockPlayerAction.bind(null, item.user_id)}>
                  <button
                    type="submit"
                    className="rounded-lg border border-border px-3 py-1.5 font-medium hover:bg-surface-muted"
                  >
                    Unblock
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-32 rounded-2xl border border-border bg-surface animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl border border-border bg-surface animate-pulse"
              />
            ))}
          </div>
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
