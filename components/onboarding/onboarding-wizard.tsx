"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Check, Compass, MapPin, ShieldCheck } from "lucide-react";
import {
  completeOnboardingAction,
  type ActionState,
} from "@/lib/actions/identity";
import type { PlayingArea } from "@/lib/auth/session";

const SKILL_LEVELS = [
  {
    value: "beginner",
    label: "Beginner",
    desc: "Recently started playing and learning rally fundamentals.",
  },
  {
    value: "recreational",
    label: "Recreational",
    desc: "Understands the game and plays occasionally with friends.",
  },
  {
    value: "intermediate",
    label: "Intermediate",
    desc: "Comfortable in competitive recreational singles games.",
  },
  {
    value: "advanced",
    label: "Advanced",
    desc: "Strong footwork, clears/smashes, and regular club play.",
  },
  {
    value: "competitive",
    label: "Competitive",
    desc: "Regularly competes in MBA, university, or SLB tournaments.",
  },
] as const;

const AVAILABILITY_SLOTS = [
  { value: "weekday_morning", label: "Weekday Mornings (6–9 AM)" },
  { value: "weekday_evening", label: "Weekday Evenings (5–10 PM)" },
  { value: "weekend_morning", label: "Weekend Mornings" },
  { value: "weekend_afternoon", label: "Weekend Afternoons" },
  { value: "weekend_evening", label: "Weekend Evenings" },
] as const;

const MATCH_PREFS = [
  { value: "both", label: "Ranked & Casual", desc: "Open to Elo matches and practice" },
  { value: "ranked", label: "Ranked Only", desc: "Competitive Elo singles" },
  { value: "casual", label: "Casual Practice", desc: "Unranked rallies & drills" },
] as const;

const initialState: ActionState = {};

export function OnboardingWizard({
  areas,
  defaultName = "",
}: {
  areas: PlayingArea[];
  defaultName?: string;
}) {
  const [state, formAction, pending] = useActionState(
    completeOnboardingAction,
    initialState
  );
  const [selectedAreas, setSelectedAreas] = useState<string[]>(
    areas[0] ? [areas[3]?.code ?? areas[0].code] : []
  );
  const [selectedSkill, setSelectedSkill] = useState<string>("intermediate");
  const [selectedPref, setSelectedPref] = useState<string>("both");
  const [selectedAvail, setSelectedAvail] = useState<string[]>([
    "weekday_evening",
    "weekend_morning",
  ]);

  function toggleArea(code: string) {
    setSelectedAreas((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      if (prev.length >= 3) return prev;
      return [...prev, code];
    });
  }

  function toggleAvail(slot: string) {
    setSelectedAvail((prev) => {
      if (prev.includes(slot)) {
        return prev.length > 1 ? prev.filter((s) => s !== slot) : prev;
      }
      return [...prev, slot];
    });
  }

  return (
    <form action={formAction} className="space-y-8">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {/* Hidden inputs for controlled multi-selects */}
      {selectedAreas.map((code) => (
        <input key={code} type="hidden" name="playing_area_codes" value={code} />
      ))}
      {selectedAvail.map((slot) => (
        <input key={slot} type="hidden" name="availability" value={slot} />
      ))}
      <input type="hidden" name="experience_category" value={selectedSkill} />
      <input type="hidden" name="match_type_pref" value={selectedPref} />

      {/* Section 1: Player Identity */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">1. Player identity</h2>
          <p className="text-xs text-muted-foreground">
            Shown on your public player card, challenges, and Colombo leaderboards.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="onb-name" className="block text-xs font-medium">
              Display name
            </label>
            <input
              id="onb-name"
              name="display_name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              defaultValue={defaultName}
              placeholder="e.g., Kavinda Perera"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="onb-gender" className="block text-xs font-medium">
              Gender <span className="text-muted-foreground">(optional)</span>
            </label>
            <select
              id="onb-gender"
              name="gender"
              defaultValue=""
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
            >
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="non_binary">Non-binary</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="onb-bio" className="block text-xs font-medium">
            Short playing note <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="onb-bio"
            name="bio"
            type="text"
            maxLength={240}
            placeholder="e.g., Plays 2x/week around Colombo 07, enjoys competitive 3×15 singles."
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
          />
        </div>
      </section>

      {/* Section 2: Initial Skill Assessment */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold">2. Initial skill self-assessment</h2>
          <p className="text-xs text-muted-foreground">
            Helps recommend balanced first opponents. Everyone still begins at{" "}
            <strong className="text-foreground tabular-nums">1,200 Elo</strong>{" "}
            (provisional) so ratings are always earned on court.
          </p>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {SKILL_LEVELS.map((level) => {
            const active = selectedSkill === level.value;
            return (
              <button
                key={level.value}
                type="button"
                onClick={() => setSelectedSkill(level.value)}
                className={`text-left rounded-xl border p-3.5 transition-colors ${
                  active
                    ? "border-court bg-court-soft/60"
                    : "border-border bg-background hover:bg-surface-muted/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{level.label}</span>
                  {active ? (
                    <Check className="h-4 w-4 text-court" aria-hidden="true" />
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-muted-foreground leading-snug">
                  {level.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Colombo Playing Areas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-court" aria-hidden="true" />
              <span>3. Preferred playing areas (pick 1–3)</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              First selected area is your primary zone. Only approximate zone centroids
              are stored.
            </p>
          </div>
          <span className="text-xs font-medium text-court tabular-nums">
            {selectedAreas.length}/3
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {areas.map((area) => {
            const active = selectedAreas.includes(area.code);
            const isPrimary = selectedAreas[0] === area.code;
            return (
              <button
                key={area.code}
                type="button"
                onClick={() => toggleArea(area.code)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors border ${
                  active
                    ? "border-court bg-court text-white"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{area.name}</span>
                {isPrimary ? (
                  <span className="rounded bg-white/20 px-1 text-[10px]">Primary</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 4: Availability & Match Type */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">4. Availability &amp; match preference</h2>
          <p className="text-xs text-muted-foreground">
            Used directly by our matchmaking compatibility engine.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_SLOTS.map((slot) => {
            const active = selectedAvail.includes(slot.value);
            return (
              <button
                key={slot.value}
                type="button"
                onClick={() => toggleAvail(slot.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                  active
                    ? "border-court bg-court-soft text-court-strong"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {slot.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {MATCH_PREFS.map((pref) => {
            const active = selectedPref === pref.value;
            return (
              <button
                key={pref.value}
                type="button"
                onClick={() => setSelectedPref(pref.value)}
                className={`text-left rounded-xl border p-3 transition-colors ${
                  active
                    ? "border-court bg-court-soft/60"
                    : "border-border bg-background hover:bg-surface-muted/60"
                }`}
              >
                <p className="text-xs font-semibold">{pref.label}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{pref.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
          <span>Initializes 1,200 Provisional Singles Elo</span>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-court px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-court-strong disabled:opacity-60"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>{pending ? "Saving profile..." : "Complete & Discover Players"}</span>
        </button>
      </div>
    </form>
  );
}

