import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Ban,
  BarChart3,
  ExternalLink,
  History,
  LogOut,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { ProfileSettingsForm } from "@/components/profile/profile-settings-form";
import { RatingChart } from "@/components/profile/rating-chart";
import { RankTierBadge } from "@/components/ui/rank-tier-badge";
import { ProfileSkeleton } from "@/components/ui/skeletons";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { TourTriggerButton } from "@/components/tour/tour-provider";
import { logoutAction, unblockPlayerAction } from "@/lib/actions/identity";
import { getPlayerHistory } from "@/lib/api/leaderboards";
import {
  getBlockedPlayers,
  requireSession,
  resolveActiveSport,
} from "@/lib/auth/session";
import { getSportMeta, isDoublesFormat, normalizeSportId } from "@/lib/sports";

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

async function ProfileContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ sport?: string; format?: string }>;
}) {
  const [sp, session, blockedData] = await Promise.all([
    searchParamsPromise,
    requireSession(),
    getBlockedPlayers(),
  ]);
  const globalSport = await resolveActiveSport(session);
  const activeSport = normalizeSportId(
    sp.sport ??
      (sp.format?.includes("_") ? sp.format.split("_")[0] : globalSport)
  );
  const activeFormat =
    sp.format && sp.format.includes("_")
      ? sp.format
      : `${activeSport}_singles`;
  const isDoublesView = isDoublesFormat(activeFormat);

  if (!session.onboarding_done || !session.profile) {
    return (
      <div className="space-y-6">
        <div className="rally-hero rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-xl font-black text-hero-fg">
            Finish setting up your player profile
          </h1>
          <p className="text-xs text-hero-muted max-w-md mx-auto">
            Signed in as <strong className="text-hero-fg">{session.user.email}</strong>.
            Pick your Colombo playing areas and skill tier to unlock matchmaking.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link
              href="/onboarding"
              className="btn-tactile-volt rounded-xl px-5 py-2.5 text-sm font-extrabold"
            >
              Continue Onboarding
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-hero-fg hover:bg-white/15 cursor-pointer"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
        <ThemeSwitcher />
      </div>
    );
  }

  const {
    profile,
    singles_rating: rating,
    doubles_rating: doublesRating,
    all_ratings: allRatings,
    user,
  } = session;
  const history = await getPlayerHistory(profile.user_id, activeFormat, activeSport);
  const currentElo = rating?.current_rating ?? 1200;
  const doublesElo = doublesRating?.current_rating ?? 1200;
  const matchedRating = allRatings.find(
    (r) => r.format_id === activeFormat && (r.sport_id ?? activeSport) === activeSport
  );
  const activeRating =
    matchedRating ?? (activeFormat === "badminton_doubles" ? doublesRating : rating);
  const activeElo = activeRating?.current_rating ?? 1200;
  const activeSportMeta = getSportMeta(activeSport);

  // Build dynamic multi-sport pill list (always Badminton Singles/Doubles + any other played sports!)
  const ratingTabs: Array<{ sport: string; format: string; label: string; elo: number }> = [
    { sport: "badminton", format: "badminton_singles", label: "Badminton Singles", elo: currentElo },
    { sport: "badminton", format: "badminton_doubles", label: "Badminton Doubles", elo: doublesElo },
  ];
  for (const r of allRatings) {
    if (!r.format_id || r.format_id === "badminton_singles" || r.format_id === "badminton_doubles") {
      continue;
    }
    const sId = normalizeSportId(r.sport_id ?? r.format_id.split("_")[0]);
    const label = `${getSportMeta(sId).name} ${isDoublesFormat(r.format_id) ? "Doubles" : "Singles"}`;
    ratingTabs.push({
      sport: sId,
      format: r.format_id,
      label,
      elo: r.current_rating,
    });
  }

  const winPct =
    activeRating && activeRating.confirmed_matches > 0
      ? ((activeRating.wins / activeRating.confirmed_matches) * 100).toFixed(1)
      : "0.0";
  const isAdmin = user.role === "admin" || user.role === "moderator";

  return (
    <div className="space-y-6">
      {/* Floodlit Stadium Profile Header */}
      <div className="rally-hero rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-volt text-volt-fg font-black text-xl shadow-sm">
            {initials(profile.display_name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-hero-fg">
                {profile.display_name}
              </h1>
              <RankTierBadge rating={currentElo} compact onHero />
              {history?.ranks.city_rank ? (
                <span className="rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-hero-fg tabular-nums">
                  #{history.ranks.city_rank} {history.ranks.city}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-hero-muted flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
              <span>
                {profile.city} · {profile.district} District ·{" "}
                <span className="capitalize">{profile.experience_category}</span> ·{" "}
                <span className="capitalize">{rating?.status ?? "provisional"}</span>
              </span>
            </p>
            {profile.bio ? (
              <p className="mt-1.5 text-xs text-hero-fg/90 max-w-lg">
                {profile.bio}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-trophy px-3.5 py-2 text-xs font-extrabold text-[#141004]"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          ) : null}
          <Link
            href={`/players/${profile.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-hero-fg hover:bg-white/15 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public card</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-hero-muted hover:text-hero-fg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>

      {/* Multi-Sport & Format Rating Toggle + Statistics Strip */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <nav
            aria-label="Rating format view"
            className="max-w-full min-w-0 flex gap-1 overflow-x-auto no-scrollbar rounded-xl border border-border bg-surface p-1 text-xs font-extrabold"
          >
            {ratingTabs.map((tab) => {
              const isCurrent = tab.format === activeFormat;
              return (
                <Link
                  key={tab.format}
                  href={`/profile?sport=${tab.sport}&format=${tab.format}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 transition-colors tabular-nums ${
                    isCurrent
                      ? "bg-court text-court-fg"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label} ({tab.elo})
                </Link>
              );
            })}
          </nav>
          <span className="text-[11px] font-semibold text-muted-foreground capitalize">
            {activeSportMeta.name} {isDoublesView ? "Doubles 2v2" : "Singles 1v1"} ·{" "}
            {activeRating?.status ?? "provisional"}
          </span>
        </div>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rally-card rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground">
              {activeSportMeta.name} {isDoublesView ? "Doubles" : "Singles"} Elo
            </p>
            <p className="mt-1 text-2xl font-black tabular-nums">
              {activeElo.toLocaleString()}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              Peak {activeRating?.highest_rating.toLocaleString() ?? "1,200"}
            </p>
          </div>
          <div className="rally-card rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground">Record (W–L)</p>
            <p className="mt-1 text-2xl font-black tabular-nums">
              {activeRating?.wins ?? 0}–{activeRating?.losses ?? 0}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {winPct}% win rate
            </p>
          </div>
          <div className="rally-card rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground">National Rank</p>
            <p className="mt-1 text-2xl font-black tabular-nums text-trophy">
              {history?.ranks.national_rank ? `#${history.ranks.national_rank}` : "—"}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {activeRating?.confirmed_matches ?? 0} ranked{" "}
              {(activeRating?.confirmed_matches ?? 0) === 1 ? "match" : "matches"}
            </p>
          </div>
          <div className="rally-card rounded-2xl p-4">
            <p className="text-xs font-semibold text-muted-foreground">Reliability</p>
            <p className="mt-1 text-2xl font-black tabular-nums text-court-strong">
              {profile.reliability_score}%
            </p>
            <p className="text-[11px] text-muted-foreground">Session show-up rate</p>
          </div>
        </section>
      </div>

      {/* Live SVG Rating Progression Chart */}
      <RatingChart
        currentRating={activeElo}
        points={history?.rating_progression ?? []}
      />

      {/* Playing Zones + Live Match History */}
      <div className="grid gap-4 md:grid-cols-12">
        <div className="min-w-0 md:col-span-5 rally-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-court" aria-hidden="true" />
            <span>Playing Zones &amp; Availability</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {profile.playing_areas.map((a) => (
              <span
                key={a.code}
                className="rounded-full bg-court-soft px-2.5 py-1 text-xs font-bold text-court-strong"
              >
                {a.name}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.availability.map((slot) => (
              <span
                key={slot}
                className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground capitalize"
              >
                {slot.replaceAll("_", " ")}
              </span>
            ))}
          </div>
          <div className="pt-2 border-t border-border inline-flex items-center gap-1.5 text-xs text-court-strong font-bold">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDPA 18+ Verified Account</span>
          </div>
        </div>

        <div className="min-w-0 md:col-span-7 rally-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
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
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                          m.result === "W"
                            ? "bg-court-soft text-court-strong"
                            : "bg-smash-soft text-smash"
                        }`}
                      >
                        {m.result}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">
                          [{getSportMeta(m.sport_id).name}
                          {isDoublesFormat(m.format_id) ? " 2v2" : ""}] vs{" "}
                          {m.opponent_name}
                        </p>
                        <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                          {m.partner_name ? `w/ ${m.partner_name} · ` : ""}
                          {m.score_line} · {formatDate(m.played_at)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {m.rating_delta !== null && m.rating_delta !== undefined ? (
                        <span
                          className={`text-xs font-extrabold tabular-nums ${
                            m.rating_delta >= 0 ? "text-court-strong" : "text-smash"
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

      {/* Interactive Feature Guide & Walkthrough */}
      <section className="rally-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm font-bold">Interactive Feature Guide &amp; Tour</h2>
          <p className="text-xs text-muted-foreground max-w-lg">
            Need a refresher on Elo scoring, 1-tap Club Mixers, Knockout Brackets, or
            multi-sport rankings? Replay the 6-step interactive spotlight walkthrough anytime.
          </p>
        </div>
        <TourTriggerButton
          variant="card-action"
          label="Replay Feature Tour"
        />
      </section>

      {/* Court Appearance (System / Light Court / Dark Arena) */}
      <ThemeSwitcher />

      {/* Privacy & Preferences */}
      <ProfileSettingsForm
        key={`${profile.user_id}:${profile.default_sport ?? "badminton"}`}
        slug={profile.slug}
        bio={profile.bio}
        visibility={profile.privacy?.profile_visibility ?? "public"}
        matchTypePref={profile.match_type_pref}
        defaultSport={profile.default_sport ?? "badminton"}
        showCasualHistory={profile.privacy?.show_casual_history ?? false}
      />

      {/* Blocked Players Management */}
      {blockedData && blockedData.blocked.length > 0 ? (
        <section className="rally-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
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
                  <p className="font-bold">{item.display_name}</p>
                  <p className="text-muted-foreground">{item.city}</p>
                </div>
                <form action={unblockPlayerAction.bind(null, item.user_id)}>
                  <button
                    type="submit"
                    className="rounded-lg border border-border px-3 py-1.5 font-semibold hover:bg-surface-muted cursor-pointer"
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

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ sport?: string; format?: string }>;
}) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent searchParamsPromise={searchParams} />
    </Suspense>
  );
}
