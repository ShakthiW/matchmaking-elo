"use client";

import { useState } from "react";
import { CheckCircle2, Crown, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import { SportEquipmentArt } from "@/components/ui/sport-equipment-art";

type PreviewSportId = "badminton" | "padel" | "pickleball" | "tennis";

const SPORT_PREVIEWS: Record<
  PreviewSportId,
  {
    name: string;
    scoring: string;
    elo: number;
    delta: string;
    tier: string;
    venue: string;
    pair1: string;
    pair1Elo: number;
    pair2: string;
    pair2Elo: number;
    mixer: string;
  }
> = {
  badminton: {
    name: "Badminton",
    scoring: "BWF 3×15 & Classic 3×21",
    elo: 1342,
    delta: "+24 Elo",
    tier: "Club Striker",
    venue: "Sugathadasa Indoor · MBA · SSC",
    pair1: "Amal W. / Dinithi J.",
    pair1Elo: 1295,
    pair2: "Kasun F. / Nadeesha P.",
    pair2Elo: 1254,
    mixer: "Friday 2v2 Americano · 8/8 in · LKR 850",
  },
  padel: {
    name: "Padel",
    scoring: "Best of 3 Sets & Pro Set 1×9",
    elo: 1288,
    delta: "+20 Elo",
    tier: "Club Striker",
    venue: "Colombo Padel Club · Padel House",
    pair1: "Amal W. / Dinithi J.",
    pair1Elo: 1264,
    pair2: "Kasun F. / Nadeesha P.",
    pair2Elo: 1218,
    mixer: "Sunset Glass-Court Mixer · 7/8 in",
  },
  pickleball: {
    name: "Pickleball",
    scoring: "Best of 3 to 11 & Single to 15",
    elo: 1240,
    delta: "+18 Elo",
    tier: "Contender",
    venue: "Colombo Pickleball Arena · Otters",
    pair1: "Nadeesha P. / Dinithi J.",
    pair1Elo: 1248,
    pair2: "Kasun F. / Amal W.",
    pair2Elo: 1212,
    mixer: "King of the Court · 3 Rounds · 6/8 in",
  },
  tennis: {
    name: "Tennis",
    scoring: "Best of 3 Sets & Fast4 Knockout",
    elo: 1310,
    delta: "+22 Elo",
    tier: "Club Striker",
    venue: "SLTA National Centre · Queen's Club",
    pair1: "Kasun F. / Amal W.",
    pair1Elo: 1304,
    pair2: "Nadeesha P. / Dinithi J.",
    pair2Elo: 1260,
    mixer: "SLTA Fast4 Cup · 8-Draw Knockout Live",
  },
};

const SPORT_KEYS: PreviewSportId[] = ["badminton", "padel", "pickleball", "tennis"];

export function SportPreviewCard() {
  const [sport, setSport] = useState<PreviewSportId>("badminton");
  const item = SPORT_PREVIEWS[sport];

  return (
    <div
      data-sport={sport}
      className="relative overflow-hidden rally-hero rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
    >
      {/* Decorative Sport Equipment Vector Art */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-5 top-10 h-40 w-40 sm:h-44 sm:w-44 opacity-25 text-hero-fg"
        style={{
          maskImage: "linear-gradient(to left, black 60%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to left, black 60%, transparent 100%)",
        }}
      >
        <SportEquipmentArt sport={sport} className="h-full w-full" />
      </div>

      {/* Interactive Sport Tabs */}
      <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
        <div
          className="flex gap-1 rounded-xl bg-white/8 p-1 border border-white/12 overflow-x-auto no-scrollbar max-w-full"
          role="tablist"
          aria-label="Preview Fiero sports"
        >
          {SPORT_KEYS.map((key) => {
            const active = sport === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSport(key)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  active
                    ? "bg-volt text-volt-fg shadow-xs"
                    : "text-hero-muted hover:text-hero-fg"
                }`}
              >
                {SPORT_PREVIEWS[key].name}
              </button>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-volt">
          <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Verified Elo</span>
        </span>
      </div>

      {/* Live Elo Snapshot */}
      <div className="relative z-10 rounded-2xl bg-white/8 border border-white/12 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-hero-muted">
              {item.name} · Official Ladder
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="text-4xl font-black tracking-tight tabular-nums text-hero-fg">
                {item.elo.toLocaleString()}
              </span>
              <span className="shrink-0 whitespace-nowrap rounded-md bg-volt px-2 py-0.5 text-[11px] font-black text-volt-fg tabular-nums">
                {item.delta}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1 rounded-full bg-court/35 border border-volt/40 px-2.5 py-1 text-[11px] font-extrabold text-volt">
              <Trophy className="h-3 w-3" aria-hidden="true" />
              <span>{item.tier}</span>
            </span>
            <p className="mt-1 text-[11px] text-hero-muted">{item.scoring}</p>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: "72%",
              background: "linear-gradient(90deg, var(--volt) 0%, var(--trophy) 100%)",
            }}
          />
        </div>
      </div>

      {/* BWF-Style Doubles Pair Mini Ladder */}
      <div className="relative z-10 rounded-2xl bg-white/6 border border-white/10 p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-hero-muted">
          <span>BWF-Style Doubles Pairs</span>
          <span className="text-volt">{item.venue}</span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-trophy/20 border border-trophy/40 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 rounded-lg bg-trophy px-2 py-0.5 text-[10px] font-black text-[#141004] shrink-0">
              <Crown className="h-3 w-3" aria-hidden="true" />
              #1
            </span>
            <span className="font-extrabold text-hero-fg truncate">{item.pair1}</span>
          </div>
          <span className="font-black tabular-nums text-volt shrink-0">
            {item.pair1Elo.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/8 border border-white/10 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center justify-center rounded-lg bg-court px-2 py-0.5 text-[10px] font-black text-court-fg shrink-0">
              #2
            </span>
            <span className="font-bold text-hero-fg/90 truncate">{item.pair2}</span>
          </div>
          <span className="font-bold tabular-nums text-hero-muted shrink-0">
            {item.pair2Elo.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Live Mixer / Bracket Strip */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-volt/25 bg-court/25 px-3.5 py-2.5 text-[11px]">
        <span className="flex items-center gap-1.5 font-bold text-hero-fg min-w-0">
          <Sparkles className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
          <span className="truncate">{item.mixer}</span>
        </span>
        <span className="inline-flex items-center gap-1 font-extrabold text-volt shrink-0">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>1-Tap</span>
        </span>
      </div>
    </div>
  );
}

