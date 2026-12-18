"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Calendar, Info, MapPin, Swords } from "lucide-react";
import { createChallengeAction } from "@/lib/actions/matchmaking";
import type { ActionState } from "@/lib/actions/identity";
import type { PlayingArea } from "@/lib/auth/session";
import type { Venue } from "@/lib/api/rally";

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
}: {
  mode: "direct" | "open";
  opponentId?: string;
  opponentName?: string;
  areas: PlayingArea[];
  venues: Venue[];
}) {
  const [state, formAction, pending] = useActionState(
    createChallengeAction,
    initialState
  );
  const [matchType, setMatchType] = useState<"ranked" | "casual">("ranked");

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

      {mode === "direct" && opponentName ? (
        <div className="rounded-xl border border-court/25 bg-court-soft/50 px-4 py-3 text-xs">
          Challenging <strong className="text-foreground">{opponentName}</strong> to a{" "}
          <strong>Badminton Singles</strong> match.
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
            onChange={(e) => setMatchType(e.target.value as "ranked" | "casual")}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="ranked">Ranked (Updates Elo)</option>
            <option value="casual">Casual Practice (Unranked)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ch-scoring" className="block text-xs font-medium">
            Scoring rules
          </label>
          <select
            id="ch-scoring"
            name="scoring_profile_id"
            defaultValue="badminton_3x15_bwf_2027"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="badminton_3x15_bwf_2027">BWF 3×15 (2027 Default)</option>
            <option value="badminton_3x21_classic">Classic 3×21</option>
            {matchType === "casual" ? (
              <option value="badminton_custom_casual">Custom Recreational</option>
            ) : null}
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
          <input
            id="ch-datetime"
            name="proposed_at"
            type="datetime-local"
            required
            defaultValue={defaultFutureDateTime()}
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
            defaultValue={areas[3]?.name ?? "Colombo 07 (Cinnamon Gardens)"}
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
            defaultValue={venues[0]?.id ?? ""}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="">Custom / Court to be agreed</option>
            {venues.map((v) => (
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
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-court px-5 py-3 text-sm font-semibold text-white hover:bg-court-strong transition-colors disabled:opacity-60"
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

