"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Plus, ShieldCheck, UserPlus } from "lucide-react";
import { registerAction, type ActionState } from "@/lib/actions/identity";
import { SPORTS_LIST, type SportId } from "@/lib/sports";

const initialState: ActionState = {};

export function RegisterForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [selectedSports, setSelectedSports] = useState<SportId[]>(["badminton"]);

  function toggleSport(id: SportId) {
    setSelectedSports((prev) => {
      if (prev.includes(id)) {
        // Always keep at least 1 active sport selected
        return prev.length > 1 ? prev.filter((s) => s !== id) : prev;
      }
      return [...prev, id];
    });
  }

  return (
    <form action={formAction} className="space-y-4">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      {selectedSports.map((sp) => (
        <input key={sp} type="hidden" name="preferred_sports" value={sp} />
      ))}

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="reg-email" className="block text-xs font-medium">
          Email address
        </label>
        <input
          id="reg-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="reg-password" className="block text-xs font-medium">
          Password <span className="text-muted-foreground">(min 8 characters)</span>
        </label>
        <input
          id="reg-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Create a strong password"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="reg-dob" className="block text-xs font-medium">
            Date of birth
          </label>
          <input
            id="reg-dob"
            name="dob"
            type="date"
            required
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-phone" className="block text-xs font-medium">
            Mobile number <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="reg-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+94 77 123 4567"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
          />
        </div>
      </div>

      {/* Quick-Add Sports Picker */}
      <div className="space-y-2 rounded-2xl border border-border bg-surface-muted/40 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-foreground">
            Quick-add your sports
          </span>
          <span className="text-[11px] font-semibold text-court-strong tabular-nums">
            {selectedSports.length} selected
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {SPORTS_LIST.map((sp) => {
            const active = selectedSports.includes(sp.id);
            return (
              <button
                key={sp.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSport(sp.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "border-court bg-court-soft text-court-strong shadow-xs"
                    : "border-border bg-background text-muted-foreground hover:border-court/40 hover:text-foreground"
                }`}
              >
                <span>{sp.name}</span>
                {active ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-court-strong" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Switch between your sports or quick-add more anytime from the sidebar dropdown.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 text-xs text-muted-foreground space-y-2.5">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <ShieldCheck className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
          <span>Age &amp; privacy</span>
        </div>
        <p className="leading-relaxed">
          Your date of birth is never shown publicly. Only approximate playing areas
          are shared, never residential addresses.
        </p>
        <label htmlFor="reg-age-confirm" className="flex items-start gap-2.5 cursor-pointer text-foreground">
          <input
            id="reg-age-confirm"
            type="checkbox"
            name="age_confirm"
            required
            className="mt-0.5 h-4 w-4 rounded border-border accent-court"
          />
          <span className="leading-snug">By ticking this, I confirm I&rsquo;m 18 or older.</span>
        </label>
        <label htmlFor="reg-pdpa-consent" className="flex items-start gap-2.5 cursor-pointer text-foreground">
          <input
            id="reg-pdpa-consent"
            type="checkbox"
            name="pdpa_consent"
            required
            className="mt-0.5 h-4 w-4 rounded border-border accent-court"
          />
          <span className="leading-snug">
            I consent to Fiero processing my player profile and match records under
            the Sri Lanka PDPA privacy policy.
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-tactile-court w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        <span>{pending ? "Creating account..." : "Create player account"}</span>
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Already registered?{" "}
        <Link
          href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
          className="font-semibold text-court hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
