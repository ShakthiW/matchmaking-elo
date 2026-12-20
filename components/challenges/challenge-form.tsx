"use client";

import { useActionState, useMemo, useState } from "react";
import { AlertCircle, Calendar, Info, MapPin, Swords } from "lucide-react";
import { createChallengeAction } from "@/lib/actions/matchmaking";
import type { ActionState } from "@/lib/actions/identity";
import type { PlayingArea } from "@/lib/auth/session";
import type { Venue } from "@/lib/api/rally";
import { getColomboQuickTimes, matchAreaForVenue } from "@/lib/utils/quick-times";
import { SPORTS_LIST, getSportMeta, type SportId } from "@/lib/sports";

const initialState: ActionState = {};

function defaultFutureDateTime() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T18:30`;
}

export function ChallengeForm({
  mode,
  opponentId,
  opponentName,
  areas,
  venues,
  defaultSport = "badminton",
}: {
  mode: "direct" | "open";
  opponentId?: string;
  opponentName?: string;
  areas: PlayingArea[];
  venues: Venue[];
  defaultSport?: SportId;
}) {
  const [state, formAction, pending] = useActionState(
    createChallengeAction,
    initialState
  );
  const initialMeta = getSportMeta(defaultSport);
  const [sportId, setSportId] = useState<SportId>(defaultSport);
  const [matchType, setMatchType] = useState<"ranked" | "casual">("ranked");
  const [scoringId, setScoringId] = useState(initialMeta.defaultScoringId);
  const quickTimes = useMemo(() => getColomboQuickTimes(), []);
  const [proposedAt, setProposedAt] = useState(() => defaultFutureDateTime());
  const [venueId, setVenueId] = useState(venues[0]?.id ?? "");
  const [playingArea, setPlayingArea] = useState(() => {
    const matched = venues[0] ? matchAreaForVenue(venues[0].area, areas) : undefined;
    return matched?.name ?? areas[3]?.name ?? "Colombo 07 (Cinnamon Gardens)";
  });

  const sportMeta = getSportMeta(sportId);
  const filteredVenues = useMemo(() => {
    const matching = venues.filter((v) => (v.sports ?? ["badminton"]).includes(sportId));
    return matching.length > 0 ? matching : venues;
  }, [venues, sportId]);

  function handleSportChange(nextSport: SportId) {
    setSportId(nextSport);
    const meta = getSportMeta(nextSport);
    setScoringId(meta.defaultScoringId);
    const firstMatching = venues.find((v) => (v.sports ?? ["badminton"]).includes(nextSport));
    if (firstMatching) {
      setVenueId(firstMatching.id);
      const matched = matchAreaForVenue(firstMatching.area, areas);
      if (matched) setPlayingArea(matched.name);
    }
  }

  function handleVenueChange(nextVenueId: string) {
    setVenueId(nextVenueId);
    const v = venues.find((item) => item.id === nextVenueId);
    if (v) {
      const matched = matchAreaForVenue(v.area, areas);
      if (matched) setPlayingArea(matched.name);
    }
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="mode" value={mode} />
      {opponentId ? <input type="hidden" name="opponent_id" value={opponentId} /> : null}

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {/* Sport Selector */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium">Sport</span>
        <input type="hidden" name="sport_id" value={sportId} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SPORTS_LIST.map((sp) => (
            <button
              key={sp.id}
              type="button"
              onClick={() => handleSportChange(sp.id)}
              className={`rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                sportId === sp.id
                  ? "border-court bg-court text-court-fg"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {sp.name}
            </button>
          ))}
        </div>
      </div>

      {mode === "direct" && opponentName ? (
        <div className="rounded-xl border border-court/25 bg-court-soft/50 px-4 py-3 text-xs">
          Challenging <strong className="text-foreground">{opponentName}</strong> to a{" "}
          <strong>{sportMeta.name} Singles</strong> match.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="ch-type" className="block text-xs font-medium">
            Match category
          </label>
          <select
            id="ch-type"
            name="match_type"
            value={matchType}
            onChange={(e) => {
              const next = e.target.value as "ranked" | "casual";
              setMatchType(next);
              if (next === "ranked") {
                const isRankedOpt = sportMeta.scoringOptions.find(
                  (o) => o.id === scoringId && o.ranked
                );
                if (!isRankedOpt) setScoringId(sportMeta.defaultScoringId);
              }
            }}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="ranked">Ranked (Updates Rating)</option>
            <option value="casual">Casual Practice (Unranked)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ch-scoring" className="block text-xs font-medium">
            {sportMeta.name} scoring rules
          </label>
          <select
            id="ch-scoring"
            name="scoring_profile_id"
            value={scoringId}
            onChange={(e) => setScoringId(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            {sportMeta.scoringOptions
              .filter((o) => matchType === "casual" || o.ranked)
              .map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="ch-datetime"
            className="flex items-center gap-1.5 text-xs font-medium"
          >
            <Calendar className="h-3.5 w-3.5 text-court" aria-hidden="true" />
            <span>Proposed date &amp; time (SLST)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {quickTimes.map((qt) => (
              <button
                key={qt.label}
                type="button"
                onClick={() => setProposedAt(qt.value)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                  proposedAt === qt.value
                    ? "border-court bg-court-soft text-court-strong"
                    : "border-border bg-surface-muted/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {qt.label}
              </button>
            ))}
          </div>
          <input
            id="ch-datetime"
            name="proposed_at"
            type="datetime-local"
            required
            value={proposedAt}
            onChange={(e) => setProposedAt(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="ch-area"
            className="flex items-center gap-1.5 text-xs font-medium"
          >
            <MapPin className="h-3.5 w-3.5 text-court" aria-hidden="true" />
            <span>Playing area</span>
          </label>
          <select
            id="ch-area"
            name="playing_area"
            required
            value={playingArea}
            onChange={(e) => setPlayingArea(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            {areas.map((a) => (
              <option key={a.code} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="ch-venue" className="block text-xs font-medium">
            Curated Colombo venue
          </label>
          <select
            id="ch-venue"
            name="venue_id"
            value={venueId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="">Custom / Court to be agreed</option>
            {filteredVenues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.area})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ch-venue-custom" className="block text-xs font-medium">
            Custom venue note <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="ch-venue-custom"
            name="venue_name"
            type="text"
            placeholder="If not listed above"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ch-msg" className="block text-xs font-medium">
          Message <span className="text-muted-foreground">(optional)</span>
        </label>
        <input
          id="ch-msg"
          name="message"
          type="text"
          maxLength={300}
          placeholder="e.g., Let's split court fee and play 3×15 singles!"
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-court shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          <strong className="text-foreground">External court booking:</strong> Accepting a
          challenge confirms the match arrangement between players. Please book the court
          directly with the venue.
        </span>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-tactile-court w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
      >
        <Swords className="h-4 w-4" aria-hidden="true" />
        <span>
          {pending
            ? "Sending..."
            : mode === "open"
              ? "Publish Open Match"
              : "Send Challenge"}
        </span>
      </button>
    </form>
  );
}

