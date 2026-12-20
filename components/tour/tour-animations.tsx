"use client";

import { useState } from "react";
import {
  BellRing,
  CheckCircle2,
  Crown,
  Pause,
  Play,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from "lucide-react";

export type TourSceneId =
  | "welcome"
  | "discover"
  | "mixers"
  | "matches"
  | "ranks"
  | "profile";

const SCENE_META: Record<TourSceneId, { badge: string; duration: string }> = {
  welcome: { badge: "ARENA PREVIEW", duration: "0:06" },
  discover: { badge: "MATCHMAKING DEMO", duration: "0:05" },
  mixers: { badge: "MIXER & BRACKET DEMO", duration: "0:06" },
  matches: { badge: "RATING DEMO", duration: "0:05" },
  ranks: { badge: "LADDER CLIMB DEMO", duration: "0:05" },
  profile: { badge: "PLAYER CARD DEMO", duration: "0:05" },
};

function WelcomeScene() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-3.5 text-hero-fg">
      {/* Sport Pills Row */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {["Badminton", "Padel", "Pickleball", "Tennis"].map((sport, i) => (
          <span
            key={sport}
            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wide ${
              i === 0
                ? "bg-volt text-volt-fg"
                : "bg-white/10 text-hero-muted border border-white/10"
            }`}
          >
            {sport}
          </span>
        ))}
      </div>

      {/* Animated Shuttle / Ball Rally Arc */}
      <div className="relative my-1 flex items-center justify-between px-3 py-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-court/30 border border-court/60 text-[11px] font-black">
          YOU
        </div>
        <div className="relative flex-1 mx-2 h-8">
          <svg
            viewBox="0 0 140 36"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M 8 28 Q 70 -6 132 28"
              fill="none"
              stroke="rgba(196,245,0,0.35)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </svg>
          <span
            className="fiero-anim-arc absolute left-1 bottom-1 h-3 w-3 rounded-full bg-volt shadow-[0_0_12px_#c4f500]"
            aria-hidden="true"
          />
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-smash/30 border border-smash/60 text-[11px] font-black">
          OPP
        </div>
      </div>

      {/* Live Rating Bar */}
      <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2 space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-hero-muted">Official Rating Progression</span>
          <span className="fiero-anim-delta rounded-md bg-volt px-1.5 py-0.5 text-[10px] font-black text-volt-fg tabular-nums">
            1,200 → 1,248 (+48)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="fiero-anim-bar h-full w-full rounded-full"
            style={{
              background: "linear-gradient(90deg, var(--volt) 0%, var(--trophy) 100%)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function DiscoverScene() {
  return (
    <div className="relative flex h-full w-full items-center justify-between gap-3 p-3.5 text-hero-fg">
      {/* Left: Animated Radar Pulse */}
      <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
        <span
          className="fiero-anim-radar absolute h-14 w-14 rounded-full border-2 border-volt/80"
          aria-hidden="true"
        />
        <span
          className="fiero-anim-radar absolute h-14 w-14 rounded-full border border-court/80"
          style={{ animationDelay: "1.1s" }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl bg-court text-court-fg shadow-md">
          <Users className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {/* Right: Animated Match Cards */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="fiero-anim-float rounded-xl bg-white/10 border border-volt/40 px-3 py-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-extrabold truncate">Kasun Fernando</span>
            <span className="shrink-0 rounded-full bg-volt px-2 py-0.5 text-[10px] font-black text-volt-fg tabular-nums">
              94% match
            </span>
          </div>
          <p className="mt-0.5 text-[10px] text-hero-muted truncate">
            Colombo 07 · 1,240 rating · ~2.1 km
          </p>
        </div>

        <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold truncate">Friday Padel Mixer</p>
            <p className="text-[10px] text-hero-muted tabular-nums">
              7/8 in · ~LKR 850 split
            </p>
          </div>
          <span className="shrink-0 rounded-lg bg-court px-2 py-1 text-[10px] font-extrabold text-court-fg">
            1-Tap In
          </span>
        </div>
      </div>
    </div>
  );
}

function MixersScene() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-3.5 text-hero-fg">
      <div className="flex items-center justify-between text-[10px]">
        <span className="inline-flex items-center gap-1 rounded-full bg-trophy/25 border border-trophy/50 px-2 py-0.5 font-extrabold text-trophy">
          <Trophy className="h-3 w-3" aria-hidden="true" />
          Rating-Seeded Knockout
        </span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 font-bold text-hero-muted">
          Americano · 2v2
        </span>
      </div>

      {/* Animated Mini Bracket */}
      <div className="grid grid-cols-3 items-center gap-2 my-1">
        <div className="space-y-1.5">
          <div className="rounded-lg border border-volt/50 bg-white/12 px-2 py-1 text-[10px] font-bold flex justify-between">
            <span className="truncate">#1 Dinithi</span>
            <span className="text-volt tabular-nums">2</span>
          </div>
          <div className="rounded-lg border border-white/12 bg-white/6 px-2 py-1 text-[10px] text-hero-muted flex justify-between">
            <span className="truncate">#4 Amal</span>
            <span className="tabular-nums">0</span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="h-0.5 w-full bg-gradient-to-r from-volt/40 via-volt to-trophy" />
          <span className="mt-1 text-[9px] font-extrabold uppercase tracking-wider text-volt">
            Auto-Advance
          </span>
        </div>

        <div className="fiero-anim-float rounded-xl border border-trophy/70 bg-trophy/20 px-2.5 py-2 text-center">
          <Crown className="mx-auto h-4 w-4 text-trophy" aria-hidden="true" />
          <p className="mt-0.5 text-[10px] font-black text-hero-fg">Champion</p>
          <p className="text-[9px] font-bold text-volt">Dinithi P.</p>
        </div>
      </div>

      <p className="text-[10px] text-hero-muted flex items-center gap-1.5">
        <Sparkles className="h-3 w-3 text-volt shrink-0" aria-hidden="true" />
        <span>Zero repeat partners in Americano · Top seeds get Round 1 Byes</span>
      </p>
    </div>
  );
}

function MatchesScene() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-3.5 text-hero-fg">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-volt">
          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          BWF 3×15 Ranked
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-court/35 border border-court/70 px-2 py-0.5 text-[10px] font-bold">
          <CheckCircle2 className="h-3 w-3 text-volt" aria-hidden="true" />
          Mutual Confirm
        </span>
      </div>

      {/* Scoreboard */}
      <div className="rounded-xl bg-white/10 border border-white/15 p-2.5 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span>You (Side A)</span>
          <div className="flex items-center gap-1.5 tabular-nums">
            <span className="rounded bg-volt px-1.5 py-0.5 text-[11px] text-volt-fg">15</span>
            <span className="rounded bg-volt px-1.5 py-0.5 text-[11px] text-volt-fg">15</span>
            <span className="fiero-anim-delta rounded bg-court px-1.5 py-0.5 text-[10px] text-court-fg">
              +22
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-hero-muted">
          <span>Opponent (Side B)</span>
          <div className="flex items-center gap-1.5 tabular-nums">
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">11</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">13</span>
            <span className="fiero-anim-delta rounded bg-smash/80 px-1.5 py-0.5 text-[10px] text-white">
              -22
            </span>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-hero-muted">
        Your rating updates the instant your opponent confirms the score.
      </p>
    </div>
  );
}

function RanksScene() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-3.5 text-hero-fg">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-extrabold uppercase tracking-wider text-volt">
          City · National Ladder
        </span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 font-bold text-hero-muted">
          Singles · Doubles
        </span>
      </div>

      <div className="relative h-22 overflow-hidden space-y-1.5">
        <div className="fiero-anim-climb relative z-10 flex items-center justify-between rounded-xl border border-volt/65 bg-court/35 px-3 py-1.5 shadow-sm">
          <div className="flex items-center gap-2">
            <Crown className="h-3.5 w-3.5 text-trophy shrink-0" aria-hidden="true" />
            <span className="text-xs font-black">You · #1</span>
          </div>
          <span className="rounded-md bg-volt px-1.5 py-0.5 text-[10px] font-black text-volt-fg tabular-nums">
            1,342 ↑
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/6 px-3 py-1.5 text-xs text-hero-muted">
          <span>#2 Nadeesha P.</span>
          <span className="tabular-nums font-bold">1,318</span>
        </div>
      </div>

      <p className="text-[10px] text-hero-muted">
        Independent rating pools per sport &amp; format — Badminton, Padel, Pickleball &amp; Tennis.
      </p>
    </div>
  );
}

function ProfileScene() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-3.5 text-hero-fg">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold text-volt">
          Dual Ratings &amp; Live Alerts
        </span>
        <span className="fiero-anim-delta inline-flex items-center gap-1 rounded-full bg-smash px-2 py-0.5 text-[10px] font-extrabold text-white">
          <BellRing className="h-3 w-3" aria-hidden="true" />
          +22 Rating Confirmed
        </span>
      </div>

      {/* Animated Sparkline Graph */}
      <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2">
        <svg
          viewBox="0 0 220 52"
          className="h-12 w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fieroTourLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00d69b" />
              <stop offset="100%" stopColor="#c4f500" />
            </linearGradient>
          </defs>
          <path
            d="M 6 42 L 42 36 L 78 39 L 116 24 L 154 27 L 190 12 L 214 6"
            fill="none"
            stroke="url(#fieroTourLine)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="fiero-anim-spark"
          />
          <circle cx="214" cy="6" r="4" fill="#c4f500" />
        </svg>
      </div>

      <div className="flex items-center justify-between text-[10px] text-hero-muted">
        <span>Peak Rating · Win Streak · Reliability</span>
        <span className="font-bold text-hero-fg">100% Reliable</span>
      </div>
    </div>
  );
}

export function TourScenarioPreview({ scene }: { scene: TourSceneId }) {
  const [paused, setPaused] = useState(false);
  const meta = SCENE_META[scene];

  return (
    <div
      className="fiero-stage relative overflow-hidden rounded-2xl rally-hero border border-hero-border"
      data-paused={paused ? "true" : "false"}
    >
      {/* Top Stage Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-1.5 text-[10px]">
        <span className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-hero-muted">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              paused ? "bg-trophy" : "bg-volt"
            }`}
            aria-hidden="true"
          />
          <span>{meta.badge}</span>
          <span className="font-mono text-white/50">{meta.duration}</span>
        </span>
        {/* WCAG 2.2.2 Pause/Play control — no aria-pressed when label swaps */}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play scenario animation" : "Pause scenario animation"}
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-0.5 text-[10px] font-bold text-hero-fg transition-colors cursor-pointer"
        >
          {paused ? (
            <>
              <Play className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>

      {/* Motion Stage */}
      <div className="h-36 sm:h-40 w-full">
        {scene === "welcome" ? <WelcomeScene /> : null}
        {scene === "discover" ? <DiscoverScene /> : null}
        {scene === "mixers" ? <MixersScene /> : null}
        {scene === "matches" ? <MatchesScene /> : null}
        {scene === "ranks" ? <RanksScene /> : null}
        {scene === "profile" ? <ProfileScene /> : null}
      </div>

      {/* Looping Video Progress Scrubber */}
      <div className="h-1 w-full bg-white/10">
        <div
          key={scene}
          className="fiero-anim-scrubber h-full w-full bg-volt/90"
        />
      </div>
    </div>
  );
}

