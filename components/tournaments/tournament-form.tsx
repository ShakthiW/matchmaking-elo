"use client";

import { useActionState, useMemo, useState } from "react";
import { AlertCircle, Banknote, Calendar, Trophy, Users } from "lucide-react";
import { createTournamentAction } from "@/lib/actions/tournaments";
import type { ActionState } from "@/lib/actions/identity";
import type { PlayingArea } from "@/lib/auth/session";
import type { Venue } from "@/lib/api/rally";
import type { GroupListItem } from "@/lib/api/groups";
import { getColomboQuickTimes, matchAreaForVenue } from "@/lib/utils/quick-times";
import {
  SPORTS_LIST,
  formatIdFor,
  getSportMeta,
  type SportId,
} from "@/lib/sports";

const initialState: ActionState = {};

function defaultTournamentTime() {
  const d = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
}

export function TournamentForm({
  areas,
  venues,
  myGroups = [],
  defaultSport = "badminton",
}: {
  areas: PlayingArea[];
  venues: Venue[];
  myGroups?: GroupListItem[];
  defaultSport?: SportId;
}) {
  const [state, formAction, pending] = useActionState(
    createTournamentAction,
    initialState
  );
  const initialMeta = getSportMeta(defaultSport);
  const [sportId, setSportId] = useState<SportId>(defaultSport);
  const [formatKind, setFormatKind] = useState<"singles" | "doubles">(
    initialMeta.defaultFormat
  );
  const [scoringId, setScoringId] = useState(initialMeta.defaultScoringId);
  const [maxEntrants, setMaxEntrants] = useState(8);
  const quickTimes = useMemo(() => getColomboQuickTimes(), []);
  const [startsAt, setStartsAt] = useState(() => defaultTournamentTime());
  const [venueId, setVenueId] = useState(venues[0]?.id ?? "");
  const [playingArea, setPlayingArea] = useState(() => {
    const matched = venues[0] ? matchAreaForVenue(venues[0].area, areas) : undefined;
    return matched?.code ?? areas[3]?.code ?? "colombo-07";
  });

  const sportMeta = getSportMeta(sportId);
  const filteredVenues = useMemo(() => {
    const matching = venues.filter((v) => (v.sports ?? ["badminton"]).includes(sportId));
    return matching.length > 0 ? matching : venues;
  }, [venues, sportId]);

  function handleSportChange(nextSport: SportId) {
    setSportId(nextSport);
    const meta = getSportMeta(nextSport);
    setFormatKind(meta.defaultFormat);
    setScoringId(meta.defaultScoringId);
    const firstMatching = venues.find((v) => (v.sports ?? ["badminton"]).includes(nextSport));
    if (firstMatching) {
      setVenueId(firstMatching.id);
      const matched = matchAreaForVenue(firstMatching.area, areas);
      if (matched) setPlayingArea(matched.code);
    }
  }

  function handleVenueChange(nextVenueId: string) {
    setVenueId(nextVenueId);
    const v = venues.find((item) => item.id === nextVenueId);
    if (v) {
      const matched = matchAreaForVenue(v.area, areas);
      if (matched) setPlayingArea(matched.code);
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-smash/40 bg-smash-soft p-3 text-xs font-semibold text-smash"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {/* Sport Selector */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold">Sport</span>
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

      <div className="space-y-1.5">
        <label htmlFor="tourn-title" className="block text-xs font-semibold">
          Tournament title
        </label>
        <input
          id="tourn-title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={100}
          placeholder={`e.g., Colombo ${sportMeta.name} Weekend Knockout Open`}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      {/* Format Selector: Singles 1v1 vs Doubles 2v2 */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold">Knockout format</span>
        <input type="hidden" name="format_id" value={formatIdFor(sportId, formatKind)} />
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setFormatKind("singles")}
            className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
              formatKind === "singles"
                ? "border-court bg-court-soft text-court-strong"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            <p className="text-xs font-extrabold">{sportMeta.name} Singles (1v1)</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              Individual rating-seeded bracket
            </p>
          </button>
          <button
            type="button"
            onClick={() => setFormatKind("doubles")}
            className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
              formatKind === "doubles"
                ? "border-court bg-court-soft text-court-strong"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            <p className="text-xs font-extrabold">{sportMeta.name} Doubles (2v2 Pairs)</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              Fixed pairs seeded by avg doubles rating
            </p>
          </button>
        </div>
      </div>

      {/* Bracket Draw Size */}
      <div className="space-y-1.5">
        <span className="flex items-center gap-1.5 text-xs font-semibold">
          <Users className="h-3.5 w-3.5 text-court" aria-hidden="true" />
          <span>
            Bracket draw size ({formatKind === "doubles" ? "pairs" : "players"})
          </span>
        </span>
        <input type="hidden" name="max_entrants" value={maxEntrants} />
        <div className="grid grid-cols-4 gap-2">
          {[4, 8, 16, 32].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setMaxEntrants(size)}
              className={`rounded-xl border py-2.5 text-center text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                maxEntrants === size
                  ? "border-court bg-court text-court-fg"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {size}-Draw
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Non-power-of-two turnouts automatically assign Round 1 Byes to top seeds.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="tourn-venue" className="block text-xs font-semibold">
            Colombo hall / venue
          </label>
          <select
            id="tourn-venue"
            name="venue_id"
            value={venueId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="">Custom venue</option>
            {filteredVenues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.area})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tourn-area" className="block text-xs font-semibold">
            Playing area
          </label>
          <select
            id="tourn-area"
            name="playing_area"
            required
            value={playingArea}
            onChange={(e) => setPlayingArea(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            {areas.map((a) => (
              <option key={a.code} value={a.code}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="tourn-start"
          className="flex items-center gap-1.5 text-xs font-semibold"
        >
          <Calendar className="h-3.5 w-3.5 text-court" aria-hidden="true" />
          <span>Start date &amp; time (SLST)</span>
        </label>
        <div className="flex flex-wrap gap-1.5">
          {quickTimes.map((qt) => (
            <button
              key={qt.label}
              type="button"
              onClick={() => setStartsAt(qt.value)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                startsAt === qt.value
                  ? "border-court bg-court-soft text-court-strong"
                  : "border-border bg-surface-muted/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {qt.label}
            </button>
          ))}
        </div>
        <input
          id="tourn-start"
          name="starts_at"
          type="datetime-local"
          required
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="tourn-type" className="block text-xs font-semibold">
            Rating mode
          </label>
          <select
            id="tourn-type"
            name="match_type"
            defaultValue="ranked"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="ranked">Ranked (Updates Official Rating)</option>
            <option value="casual">Casual Knockout (Unranked)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tourn-scoring" className="block text-xs font-semibold">
            {sportMeta.name} scoring profile
          </label>
          <select
            id="tourn-scoring"
            name="scoring_profile_id"
            value={scoringId}
            onChange={(e) => setScoringId(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            {sportMeta.scoringOptions
              .filter((o) => o.ranked)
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
            htmlFor="tourn-fee"
            className="flex items-center gap-1.5 text-xs font-semibold"
          >
            <Banknote className="h-3.5 w-3.5 text-court" aria-hidden="true" />
            <span>Entry fee (LKR, 0 for free)</span>
          </label>
          <input
            id="tourn-fee"
            name="entry_fee_lkr"
            type="number"
            min={0}
            step={100}
            defaultValue={1500}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm tabular-nums outline-none focus:border-court"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="tourn-prize"
            className="flex items-center gap-1.5 text-xs font-semibold"
          >
            <Trophy className="h-3.5 w-3.5 text-trophy" aria-hidden="true" />
            <span>Prizes / trophies (optional)</span>
          </label>
          <input
            id="tourn-prize"
            name="prize_notes"
            type="text"
            maxLength={240}
            placeholder="e.g., Winner trophy + Yonex AS-30 shuttle tube"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="tourn-min-elo" className="block text-xs font-semibold">
            Min rating <span className="text-muted-foreground">(opt)</span>
          </label>
          <input
            id="tourn-min-elo"
            name="min_elo"
            type="number"
            placeholder="Any"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm tabular-nums outline-none focus:border-court"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="tourn-max-elo" className="block text-xs font-semibold">
            Max rating <span className="text-muted-foreground">(opt)</span>
          </label>
          <input
            id="tourn-max-elo"
            name="max_elo"
            type="number"
            placeholder="Any"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm tabular-nums outline-none focus:border-court"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="tourn-group" className="block text-xs font-semibold">
            Link Squad <span className="text-muted-foreground">(opt)</span>
          </label>
          <select
            id="tourn-group"
            name="group_id"
            defaultValue=""
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="">Standalone open draw</option>
            {myGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="tourn-desc" className="block text-xs font-semibold">
          Tournament details <span className="text-muted-foreground">(optional)</span>
        </label>
        <input
          id="tourn-desc"
          name="description"
          type="text"
          maxLength={600}
          placeholder="e.g., Check-in 8:30 AM. Feather shuttles provided. Single elimination knockout."
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-tactile-court w-full rounded-xl px-5 py-3 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
      >
        {pending ? "Publishing tournament..." : "Publish Knockout Tournament"}
      </button>
    </form>
  );
}

