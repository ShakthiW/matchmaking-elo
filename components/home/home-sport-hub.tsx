"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";
import {
  RankTierBadge,
  getTierProgress,
} from "@/components/ui/rank-tier-badge";
import { SportEquipmentArt } from "@/components/ui/sport-equipment-art";
import {
  setActiveSportAction,
  updatePreferredSportsAction,
} from "@/lib/actions/identity";
import type { HomeDashboard, SportSummaryItem } from "@/lib/api/leaderboards";
import {
  SPORTS_LIST,
  getSportMeta,
  isDoublesFormat,
  normalizeSportId,
  type SportId,
} from "@/lib/sports";

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

export function HomeSportHub({
  activeSport,
  defaultSport,
  preferredSports,
  sportSummaries,
  displayName,
  city,
  reliabilityScore,
  onboardingDone,
  nextMatch,
}: {
  activeSport: SportId;
  defaultSport: SportId;
  preferredSports: SportId[];
  sportSummaries: SportSummaryItem[];
  displayName: string;
  city: string;
  reliabilityScore: number;
  onboardingDone: boolean;
  nextMatch: HomeDashboard["next_match"];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const slides: SportSummaryItem[] =
    sportSummaries.length > 0
      ? sportSummaries
      : [
          {
            sport_id: activeSport,
            singles_rating: 1200,
            singles_highest: 1200,
            singles_matches: 0,
            singles_wins: 0,
            singles_losses: 0,
            singles_status: "provisional",
            doubles_rating: 1200,
            doubles_matches: 0,
            doubles_wins: 0,
            doubles_losses: 0,
            doubles_status: "provisional",
            city_rank: null,
            national_rank: null,
            doubles_city_rank: null,
            doubles_national_rank: null,
          },
        ];

  const initialSlideIdx = Math.max(
    0,
    slides.findIndex((s) => normalizeSportId(s.sport_id) === activeSport)
  );
  const [slideIdx, setSlideIdx] = useState(initialSlideIdx);

  const safeIdx = slideIdx < slides.length ? slideIdx : 0;
  const currentSlide = slides[safeIdx];
  const slideSportId = normalizeSportId(currentSlide.sport_id);
  const slideMeta = getSportMeta(slideSportId);
  const activeMeta = getSportMeta(activeSport);
  const isSlideActiveSport = slideSportId === activeSport;

  const currentElo = currentSlide.singles_rating;
  const lifetimeDelta = currentElo - 1200;
  const { tier, pct, remaining } = getTierProgress(currentElo);

  const totalMatchesAll = slides.reduce(
    (sum, s) => sum + s.singles_matches + s.doubles_matches,
    0
  );
  const totalWinsAll = slides.reduce(
    (sum, s) => sum + s.singles_wins + s.doubles_wins,
    0
  );
  const totalLossesAll = slides.reduce(
    (sum, s) => sum + s.singles_losses + s.doubles_losses,
    0
  );

  const addableSports = SPORTS_LIST.filter((s) => !preferredSports.includes(s.id));

  function handleSwitchSport(sportId: SportId) {
    const idx = slides.findIndex((s) => normalizeSportId(s.sport_id) === sportId);
    if (idx >= 0) setSlideIdx(idx);
    startTransition(async () => {
      await setActiveSportAction(sportId);
      router.push(`/app?sport=${sportId}`);
    });
  }

  function handleQuickAddAndSwitch(sportId: SportId) {
    const nextList = Array.from(new Set([...preferredSports, sportId]));
    startTransition(async () => {
      await updatePreferredSportsAction(nextList, sportId);
      router.push(`/app?sport=${sportId}`);
    });
  }

  function prevSlide() {
    setSlideIdx((i) => (i - 1 + slides.length) % slides.length);
  }

  function nextSlide() {
    setSlideIdx((i) => (i + 1) % slides.length);
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-4 md:grid-cols-12">
        {/* LEFT (7 cols): Sport Rating Carousel Banner */}
        <div
          data-tour="home-elo"
          data-sport={slideSportId}
          className="relative overflow-hidden md:col-span-7 min-w-0 rally-hero rounded-3xl p-6 flex flex-col justify-between gap-5"
        >
          {/* Decorative Sport Equipment Vector Art (Badminton / Padel / Pickleball / Tennis) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-6 top-10 sm:-right-2 sm:top-8 h-44 w-44 sm:h-52 sm:w-52 opacity-30 sm:opacity-35 text-hero-fg transition-opacity duration-300"
            style={{
              maskImage: "linear-gradient(to left, black 62%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to left, black 62%, transparent 100%)",
            }}
          >
            <SportEquipmentArt sport={slideSportId} className="h-full w-full" />
          </div>

          <div className="relative z-10">
            {/* Carousel Top Row: Sport Title, Active Pill, Prev/Next Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-volt px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-volt-fg">
                  {slideMeta.name}
                </span>
                {isSlideActiveSport ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-court/30 border border-volt/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-volt">
                    <span className="h-1.5 w-1.5 rounded-full bg-volt" aria-hidden="true" />
                    Now Selected
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleSwitchSport(slideSportId)}
                    className="rounded-full bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-hero-fg transition-colors cursor-pointer"
                  >
                    Switch to {slideMeta.name}
                  </button>
                )}
              </div>

              {slides.length > 1 ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-hero-muted tabular-nums mr-1">
                    {safeIdx + 1} / {slides.length}
                  </span>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous sport banner"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-hero-fg hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next sport banner"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-hero-fg hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="text-xs font-medium text-hero-muted">
                  {city || "Colombo"} · Singles
                </span>
              )}
            </div>

            {/* Tier & Status Badges */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RankTierBadge rating={currentElo} onHero />
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-hero-fg">
                <ShieldCheck className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
                <span className="capitalize">{currentSlide.singles_status}</span> ·{" "}
                {currentSlide.singles_matches}/10
              </span>
            </div>

            {/* Primary Rating Number */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-5xl font-black tracking-tight tabular-nums text-hero-fg">
                {currentElo.toLocaleString()}
              </span>
              <span className="text-sm font-semibold text-hero-muted">
                {displayName ? `${displayName}'s ${slideMeta.name} rating` : `${slideMeta.name} rating`}
              </span>
              {currentSlide.singles_matches > 0 ? (
                <span
                  className={`rounded-lg px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                    lifetimeDelta >= 0
                      ? "bg-volt text-volt-fg"
                      : "bg-smash text-smash-fg"
                  }`}
                >
                  {lifetimeDelta >= 0 ? `+${lifetimeDelta}` : lifetimeDelta} pts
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
                    {remaining} pts to <strong className="text-hero-fg">{tier.nextName}</strong>
                  </span>
                  <span>{tier.nextElo.toLocaleString()}</span>
                </div>
              </div>
            ) : null}

            {!onboardingDone ? (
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
                  {currentSlide.singles_highest.toLocaleString()}
                </strong>{" "}
                · Record{" "}
                <strong className="text-hero-fg tabular-nums">
                  {currentSlide.singles_wins}W–{currentSlide.singles_losses}L
                </strong>{" "}
                · Reliability{" "}
                <strong className="text-volt tabular-nums">{reliabilityScore}%</strong>
              </p>
            )}
          </div>

          {/* Bottom Rank Strip + Carousel Dots */}
          <div className="relative z-10 space-y-3 pt-4 border-t border-white/15">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-hero-muted">
                  {city || "Colombo"} Singles
                </p>
                <p className="mt-0.5 text-xl font-black tabular-nums text-hero-fg">
                  {currentSlide.city_rank ? `#${currentSlide.city_rank}` : "Unranked"}
                </p>
              </div>
              <div>
                <p className="text-xs text-hero-muted">National Singles</p>
                <p className="mt-0.5 text-xl font-black tabular-nums text-hero-fg">
                  {currentSlide.national_rank ? `#${currentSlide.national_rank}` : "Unranked"}
                </p>
              </div>
              <Link
                href={`/ranks?sport=${slideSportId}&format=${slideSportId}_doubles`}
                className="group"
              >
                <p className="text-xs text-hero-muted group-hover:text-volt transition-colors">
                  {slideMeta.name} Doubles →
                </p>
                <p className="mt-0.5 text-xl font-black tabular-nums text-volt">
                  {currentSlide.doubles_rating.toLocaleString()}
                </p>
              </Link>
            </div>

            {slides.length > 1 ? (
              <div
                className="flex items-center justify-center gap-1.5 pt-1"
                role="tablist"
                aria-label="Sport rating slides"
              >
                {slides.map((s, idx) => {
                  const active = idx === safeIdx;
                  const meta = getSportMeta(s.sport_id);
                  return (
                    <button
                      key={s.sport_id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Preview ${meta.name} rating`}
                      onClick={() => setSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        active ? "w-6 bg-volt" : "w-2 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>

        {/* RIGHT (5 cols): All-Sports Summary + Next On Court */}
        <div className="md:col-span-5 min-w-0 rally-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-extrabold">
                <Layers className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
                <span>All Sports Summary</span>
              </span>
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
                {totalMatchesAll} {totalMatchesAll === 1 ? "match" : "matches"} ·{" "}
                {totalWinsAll}W–{totalLossesAll}L
              </span>
            </div>

            <div className="space-y-2">
              {slides.map((s) => {
                const spId = normalizeSportId(s.sport_id);
                const meta = getSportMeta(spId);
                const isSelected = spId === activeSport;
                const totalW = s.singles_wins + s.doubles_wins;
                const totalL = s.singles_losses + s.doubles_losses;
                return (
                  <button
                    key={spId}
                    type="button"
                    disabled={pending}
                    onClick={() => handleSwitchSport(spId)}
                    className={`w-full rounded-2xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? "border-court bg-court-soft/60 shadow-xs"
                        : "border-border bg-surface-muted/40 hover:border-court/40 hover:bg-surface-muted"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold">{meta.name}</span>
                        {isSelected ? (
                          <span className="rounded-full bg-volt px-1.5 py-0.5 text-[9px] font-black uppercase text-volt-fg">
                            Active
                          </span>
                        ) : null}
                        {spId === defaultSport ? (
                          <span className="rounded-full bg-surface px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground border border-border">
                            Default
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-muted-foreground tabular-nums mt-0.5">
                        {totalW}W–{totalL}L · {s.singles_matches + s.doubles_matches} rated
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className="block text-sm font-black leading-tight">
                        {s.singles_rating.toLocaleString()}{" "}
                        <span className="text-[10px] font-bold text-muted-foreground">1v1</span>
                      </span>
                      <span className="block text-[11px] font-bold text-court-strong">
                        {s.doubles_rating.toLocaleString()}{" "}
                        <span className="text-[10px] font-semibold text-muted-foreground">2v2</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Compact Next On Court for Active Sport */}
            <div className="pt-2 border-t border-border">
              <div className="flex items-center justify-between gap-2 text-xs font-bold mb-2">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarClock className="h-3.5 w-3.5 text-court" aria-hidden="true" />
                  <span>Next {activeMeta.name} Fixture</span>
                </span>
                {nextMatch ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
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
                  className="block rounded-xl border border-court/35 bg-court-soft/40 p-3 hover:border-court transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold truncate">
                      vs {nextMatch.opponent_name} ({nextMatch.opponent_elo} rating)
                    </p>
                    {isDoublesFormat(nextMatch.format_id) ? (
                      <span className="shrink-0 rounded-full bg-court text-court-fg px-1.5 py-0.5 text-[9px] font-extrabold uppercase">
                        2v2
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {formatSLTime(nextMatch.scheduled_at)} ·{" "}
                    {nextMatch.venue_snapshot?.venue_name ?? "Colombo court"}
                  </p>
                </Link>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  No upcoming {activeMeta.name} match scheduled yet.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/discover?tab=sessions"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>Sessions</span>
            </Link>
            <Link
              href="/ranks"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <Trophy className="h-3.5 w-3.5 text-trophy" aria-hidden="true" />
              <span>Ranks</span>
            </Link>
            <Link
              href="/discover?tab=squads"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-smash" aria-hidden="true" />
              <span>Squads</span>
            </Link>
            <Link
              href="/matches"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted/70 px-3 py-2 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
            >
              <TrendingUp className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>Matches</span>
            </Link>
          </div>
        </div>
      </section>

      {/* BELOW HERO: Active Sport Status + Quick Sport Selector & Quick Add */}
      <section
        aria-label="Active sport selector"
        className="rally-card rounded-2xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">
            Now Selected:
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-volt px-3 py-1 text-xs font-black uppercase tracking-wider text-volt-fg">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{activeMeta.name}</span>
          </span>
          <span className="text-[11px] text-muted-foreground">
            All pages (Discover, Matches &amp; Ranks) are filtered to {activeMeta.name}.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {preferredSports.map((spId) => {
            const meta = getSportMeta(spId);
            const active = spId === activeSport;
            return (
              <button
                key={spId}
                type="button"
                disabled={pending}
                aria-pressed={active}
                onClick={() => handleSwitchSport(spId)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  active
                    ? "bg-court text-court-fg shadow-xs"
                    : "border border-border bg-surface-muted/60 text-foreground hover:border-court/40"
                }`}
              >
                {meta.name}
              </button>
            );
          })}
          {addableSports.map((sp) => (
            <button
              key={sp.id}
              type="button"
              disabled={pending}
              onClick={() => handleQuickAddAndSwitch(sp.id)}
              className="inline-flex items-center gap-1 rounded-xl border border-dashed border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:border-court hover:text-court-strong transition-colors cursor-pointer"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>{sp.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

