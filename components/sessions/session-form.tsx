"use client";

import { useActionState, useMemo, useState } from "react";
import { AlertCircle, Banknote, Calendar, Users } from "lucide-react";
import { createSessionAction } from "@/lib/actions/matchmaking";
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

function defaultSessionTime() {
  const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T19:00`;
}

export function SessionForm({
  areas,
  venues,
  myGroups = [],
  defaultGroupId = "",
  defaultSport = "badminton",
}: {
  areas: PlayingArea[];
  venues: Venue[];
  myGroups?: GroupListItem[];
  defaultGroupId?: string;
  defaultSport?: SportId;
}) {
  const [state, formAction, pending] = useActionState(
    createSessionAction,
    initialState
  );
  const initialMeta = getSportMeta(defaultSport);
  const [sportId, setSportId] = useState<SportId>(defaultSport);
  const [formatKind, setFormatKind] = useState<"singles" | "doubles">(
    initialMeta.defaultFormat
  );
  const [scoringId, setScoringId] = useState(initialMeta.defaultScoringId);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [courtFee, setCourtFee] = useState(2400);
  const [shuttleFee, setShuttleFee] = useState(1600);
  const quickTimes = useMemo(() => getColomboQuickTimes(), []);
  const [startsAt, setStartsAt] = useState(() => defaultSessionTime());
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
    if (meta.defaultFormat === "doubles" && maxPlayers < 4) setMaxPlayers(8);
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

  const totalFee = Math.max(0, courtFee) + Math.max(0, shuttleFee);
  const estPerPlayer =
    totalFee > 0 && maxPlayers > 0
      ? Math.ceil(totalFee / maxPlayers / 10) * 10
      : 0;

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {/* Sport Selector: Badminton · Padel · Pickleball · Tennis */}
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

      <div className="space-y-1.5">
        <label htmlFor="sess-title" className="block text-xs font-medium">
          Session title
        </label>
        <input
          id="sess-title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={100}
          placeholder={`e.g., Thursday Night ${sportMeta.name} ${formatKind === "doubles" ? "Americano Mixer" : "Singles Ladder"}`}
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sess-venue" className="block text-xs font-medium">
            Colombo {sportMeta.name.toLowerCase()} court / venue
          </label>
          <select
            id="sess-venue"
            name="venue_id"
            value={venueId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="">Custom court name</option>
            {filteredVenues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.area})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sess-area" className="block text-xs font-medium">
            Playing area
          </label>
          <select
            id="sess-area"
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

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="sess-start"
            className="flex items-center gap-1.5 text-xs font-medium"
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
            id="sess-start"
            name="starts_at"
            type="datetime-local"
            required
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sess-dur" className="block text-xs font-medium">
            Duration (mins)
          </label>
          <select
            id="sess-dur"
            name="duration_minutes"
            defaultValue="120"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
            <option value="120">2 hours</option>
            <option value="180">3 hours</option>
          </select>
        </div>
      </div>

      {/* Format Selector: Singles (1v1) vs Doubles (2v2 Club Mixer) */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium">Match format</span>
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
              Rating-balanced 1v1 ladder courts
            </p>
          </button>
          <button
            type="button"
            onClick={() => {
              setFormatKind("doubles");
              if (maxPlayers < 4) setMaxPlayers(8);
            }}
            className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
              formatKind === "doubles"
                ? "border-court bg-court-soft text-court-strong"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            <p className="text-xs font-extrabold">{sportMeta.name} Doubles (2v2 Mixer)</p>
            <p className="text-[11px] opacity-80 mt-0.5">
              Balanced, Americano &amp; King of Court
            </p>
          </button>
        </div>
      </div>

      {/* Scoring Profile */}
      <div className="space-y-1.5">
        <label htmlFor="sess-scoring" className="block text-xs font-medium">
          {sportMeta.name} scoring rules
        </label>
        <select
          id="sess-scoring"
          name="scoring_profile_id"
          value={scoringId}
          onChange={(e) => setScoringId(e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
        >
          {sportMeta.scoringOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Capacity, Ranked/Casual, and Elo Gating */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="sess-max"
            className="flex items-center gap-1.5 text-xs font-medium"
          >
            <Users className="h-3.5 w-3.5 text-court" aria-hidden="true" />
            <span>Max players</span>
          </label>
          <input
            id="sess-max"
            name="max_players"
            type="number"
            min={formatKind === "doubles" ? 4 : 2}
            max={32}
            value={maxPlayers}
            onChange={(e) => setMaxPlayers(Number(e.target.value) || 2)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm tabular-nums outline-none focus:border-court"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sess-type" className="block text-xs font-medium">
            Match type
          </label>
          <select
            id="sess-type"
            name="match_type"
            defaultValue="ranked"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="ranked">Ranked (Counts for Rating)</option>
            <option value="casual">Casual Social</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sess-vis" className="block text-xs font-medium">
            Visibility
          </label>
          <select
            id="sess-vis"
            name="visibility"
            defaultValue="public"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="public">Public (Discoverable)</option>
            <option value="unlisted">Unlisted (WhatsApp link only)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sess-recurrence" className="block text-xs font-medium">
            Schedule recurrence
          </label>
          <select
            id="sess-recurrence"
            name="recurrence_rule"
            defaultValue="none"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="none">One-time session</option>
            <option value="weekly">Weekly (spawn next week in 1 tap)</option>
            <option value="biweekly">Every 2 weeks</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sess-group" className="block text-xs font-medium">
            Link saved squad <span className="text-muted-foreground">(notifies all members)</span>
          </label>
          <select
            id="sess-group"
            name="group_id"
            defaultValue={defaultGroupId}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="">No squad (standalone session)</option>
            {myGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.member_count} {g.member_count === 1 ? "member" : "members"})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Elo Range Gate */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sess-min-elo" className="block text-xs font-medium">
            Min rating <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="sess-min-elo"
            name="min_elo"
            type="number"
            placeholder="e.g., 1100"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm tabular-nums outline-none focus:border-court"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="sess-max-elo" className="block text-xs font-medium">
            Max rating <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="sess-max-elo"
            name="max_elo"
            type="number"
            placeholder="e.g., 1450"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm tabular-nums outline-none focus:border-court"
          />
        </div>
      </div>

      {/* LKR Court + Shuttle Cost Splitter */}
      <div className="rounded-2xl border border-border bg-surface-muted/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold flex items-center gap-1.5">
            <Banknote className="h-4 w-4 text-court" aria-hidden="true" />
            <span>LKR Court &amp; Shuttle Cost Split</span>
          </h2>
          <span className="rounded-full bg-court-soft px-2.5 py-0.5 text-xs font-semibold text-court-strong tabular-nums">
            ~LKR {estPerPlayer.toLocaleString()} / player (at full)
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="sess-court-fee" className="block text-xs text-muted-foreground">
              Total court rental (LKR)
            </label>
            <input
              id="sess-court-fee"
              name="court_fee_lkr"
              type="number"
              min={0}
              step={100}
              value={courtFee}
              onChange={(e) => setCourtFee(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="sess-shuttle-fee" className="block text-xs text-muted-foreground">
              Shuttlecocks estimate (LKR)
            </label>
            <input
              id="sess-shuttle-fee"
              name="shuttle_fee_lkr"
              type="number"
              min={0}
              step={100}
              value={shuttleFee}
              onChange={(e) => setShuttleFee(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <input
          id="sess-pay-notes"
          name="payment_notes"
          type="text"
          maxLength={200}
          placeholder="Optional payment instructions (e.g., Pay cash at court or LankaQR to host)"
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="sess-desc" className="block text-xs font-medium">
          Notes <span className="text-muted-foreground">(optional)</span>
        </label>
        <input
          id="sess-desc"
          name="description"
          type="text"
          maxLength={500}
          placeholder="e.g., Courts 2 & 3 booked. Feather shuttles provided. Auto-waitlist enabled."
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-tactile-court w-full rounded-xl px-5 py-3 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
      >
        {pending ? "Creating session poll..." : "Create Session Poll"}
      </button>
    </form>
  );
}

