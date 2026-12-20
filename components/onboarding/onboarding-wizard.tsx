"use client";

import { useActionState, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  completeOnboardingAction,
  type ActionState,
} from "@/lib/actions/identity";
import type { PlayingArea } from "@/lib/auth/session";
import { SPORTS_LIST, normalizeSportId, type SportId } from "@/lib/sports";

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
  { value: "both", label: "Ranked & Casual", desc: "Open to ranked matches and practice" },
  { value: "ranked", label: "Ranked Only", desc: "Competitive ranked matches" },
  { value: "casual", label: "Casual Practice", desc: "Unranked rallies & drills" },
] as const;

const STEPS = [
  { id: 1, title: "Identity & Skill" },
  { id: 2, title: "Colombo Zones" },
  { id: 3, title: "Schedule & Kickoff" },
] as const;

const initialState: ActionState = {};

export function OnboardingWizard({
  areas,
  defaultName = "",
  defaultSports = ["badminton"],
}: {
  areas: PlayingArea[];
  defaultName?: string;
  defaultSports?: string[];
}) {
  const [state, formAction, pending] = useActionState(
    completeOnboardingAction,
    initialState
  );
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepError, setStepError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(defaultName);
  const [gender, setGender] = useState("");
  const [bio, setBio] = useState("");
  const [selectedSports, setSelectedSports] = useState<SportId[]>(() => {
    const cleaned = Array.from(new Set(defaultSports.map((s) => normalizeSportId(s))));
    return cleaned.length > 0 ? cleaned : ["badminton"];
  });
  const [selectedAreas, setSelectedAreas] = useState<string[]>(
    areas[0] ? [areas[3]?.code ?? areas[0].code] : []
  );
  const [selectedSkill, setSelectedSkill] = useState<string>("intermediate");
  const [selectedPref, setSelectedPref] = useState<string>("both");
  const [selectedAvail, setSelectedAvail] = useState<string[]>([
    "weekday_evening",
    "weekend_morning",
  ]);

  function toggleSport(id: SportId) {
    setSelectedSports((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((s) => s !== id) : prev;
      }
      return [...prev, id];
    });
  }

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

  function goNext() {
    setStepError(null);
    if (step === 1) {
      if (displayName.trim().length < 2) {
        setStepError("Please enter a display name (at least 2 characters).");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (selectedAreas.length < 1) {
        setStepError("Pick at least 1 Colombo playing area.");
        return;
      }
      setStep(3);
    }
  }

  const pct = Math.round((step / 3) * 100);
  const errorMessage = stepError || state.error;

  return (
    <form action={formAction} className="space-y-6">
      {/* Guided Stepper Progress Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-court-strong">
            Step {step} of 3 · {STEPS[step - 1].title}
          </span>
          <span className="text-muted-foreground tabular-nums">{pct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, var(--court) 0%, var(--volt) 100%)",
            }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step) {
                    setStepError(null);
                    setStep(s.id);
                  }
                }}
                disabled={s.id > step}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-bold text-center transition-colors ${
                  current
                    ? "bg-court-soft text-court-strong border border-court/30"
                    : done
                      ? "bg-surface-muted text-foreground hover:bg-border/50 cursor-pointer"
                      : "bg-surface-muted/40 text-muted-foreground/60"
                }`}
              >
                {done ? "✓ " : `${s.id}. `}
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-smash/35 bg-smash-soft p-3.5 text-xs text-smash font-semibold"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {/* Always submit all controlled fields regardless of active step */}
      <input type="hidden" name="display_name" value={displayName} />
      <input type="hidden" name="gender" value={gender} />
      <input type="hidden" name="bio" value={bio} />
      {selectedAreas.map((code) => (
        <input key={code} type="hidden" name="playing_area_codes" value={code} />
      ))}
      {selectedAvail.map((slot) => (
        <input key={slot} type="hidden" name="availability" value={slot} />
      ))}
      {selectedSports.map((sp) => (
        <input key={sp} type="hidden" name="preferred_sports" value={sp} />
      ))}
      <input type="hidden" name="experience_category" value={selectedSkill} />
      <input type="hidden" name="match_type_pref" value={selectedPref} />

      {/* STEP 1: Identity & Skill */}
      {step === 1 ? (
        <div className="space-y-6">
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-extrabold">Player Identity</h2>
              <p className="text-xs text-muted-foreground">
                Shown on your public player card, challenges, and Colombo leaderboards.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="onb-name" className="block text-xs font-semibold">
                  Display name
                </label>
                <input
                  id="onb-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => {
                    setStepError(null);
                    setDisplayName(e.target.value);
                  }}
                  placeholder="e.g., Kavinda Perera"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onb-gender" className="block text-xs font-semibold">
                  Gender <span className="text-muted-foreground">(optional)</span>
                </label>
                <select
                  id="onb-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
                >
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="non_binary">Non-binary</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-border bg-surface-muted/40 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">Your Active Sports</span>
                <span className="text-[11px] font-semibold text-court-strong tabular-nums">
                  {selectedSports.length} selected
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SPORTS_LIST.map((sp) => {
                  const active = selectedSports.includes(sp.id);
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSport(sp.id)}
                      className={`flex items-center justify-between gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "border-court bg-court-soft text-court-strong"
                          : "border-border bg-background text-muted-foreground hover:border-court/40 hover:text-foreground"
                      }`}
                    >
                      <span>{sp.name}</span>
                      {active ? (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">
                We initialize your 1,200 provisional rating in every sport you pick. Switch or
                add more anytime from the top-left sport dropdown.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="onb-bio" className="block text-xs font-semibold">
                Short playing note <span className="text-muted-foreground">(optional)</span>
              </label>
              <input
                id="onb-bio"
                type="text"
                maxLength={240}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g., Plays 2x/week around Colombo 07, enjoys competitive 3×15 singles."
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
              />
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-base font-extrabold">Initial Skill Self-Assessment</h2>
              <p className="text-xs text-muted-foreground">
                Everyone starts at <strong className="text-foreground tabular-nums">1,200</strong>{" "}
                (provisional); this helps recommend balanced first opponents.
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
                    className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      active
                        ? "border-court bg-court-soft/60 ring-2 ring-court/20"
                        : "border-border bg-background hover:bg-surface-muted/60"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{level.label}</span>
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
        </div>
      ) : null}

      {/* STEP 2: Colombo Playing Areas */}
      {step === 2 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-court" aria-hidden="true" />
                <span>Preferred Colombo Playing Zones (pick 1–3)</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                First selected area is your primary zone. Only approximate zone centroids
                are stored — never your home address.
              </p>
            </div>
            <span className="rounded-full bg-court-soft px-2.5 py-1 text-xs font-extrabold text-court-strong tabular-nums">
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
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors border cursor-pointer ${
                    active
                      ? "border-court bg-court text-court-fg font-bold"
                      : "border-border bg-background text-muted-foreground hover:text-foreground hover:border-court/40"
                  }`}
                >
                  <span>{area.name}</span>
                  {isPrimary ? (
                    <span className="rounded-full bg-volt px-1.5 py-0.25 text-[10px] font-black text-volt-fg">
                      Primary
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* STEP 3: Availability, Match Pref & 1,200 Elo Kickoff */}
      {step === 3 ? (
        <div className="space-y-5">
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-extrabold">Weekly Availability &amp; Match Type</h2>
              <p className="text-xs text-muted-foreground">
                Feeds directly into our Colombo matchmaking compatibility score.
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
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "border-court bg-court-soft text-court-strong font-bold"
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
                    className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      active
                        ? "border-court bg-court-soft/60 ring-2 ring-court/20"
                        : "border-border bg-background hover:bg-surface-muted/60"
                    }`}
                  >
                    <p className="text-xs font-bold">{pref.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{pref.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 1,200 Elo Kickoff Summary */}
          <div className="rally-hero rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <p className="font-extrabold text-volt flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ready for Court Kickoff</span>
              </p>
              <p className="text-hero-fg font-bold">
                {displayName || "New Player"} · {selectedAreas.length}{" "}
                {selectedAreas.length === 1 ? "Colombo zone" : "Colombo zones"} ·{" "}
                <span className="capitalize">{selectedSkill}</span>
              </p>
            </div>
            <span className="rounded-xl bg-volt px-3 py-1.5 text-sm font-black text-volt-fg tabular-nums">
              1,200
            </span>
          </div>
        </div>
      ) : null}

      {/* Navigation Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => {
              setStepError(null);
              setStep((s) => (s === 3 ? 2 : 1));
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs font-bold hover:bg-border/50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
            <span>Starts you at a 1,200 provisional rating</span>
          </div>
        )}

        {step < 3 ? (
          <button
            key="onboarding-continue"
            type="button"
            onClick={goNext}
            className="btn-tactile-court inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-extrabold cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            key="onboarding-submit"
            type="submit"
            disabled={pending}
            className="btn-tactile-court inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>{pending ? "Saving profile..." : "Complete & Discover Players"}</span>
          </button>
        )}
      </div>
    </form>
  );
}
