"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, ShieldCheck, UserPlus } from "lucide-react";
import { registerAction, type ActionState } from "@/lib/actions/identity";

const initialState: ActionState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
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
            Date of birth <span className="text-court">(18+ required)</span>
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

      <div className="rounded-xl border border-border bg-surface-muted/60 p-3.5 text-xs text-muted-foreground space-y-2.5">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <ShieldCheck className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
          <span>18+ Colombo Pilot &amp; Sri Lanka PDPA Consent</span>
        </div>
        <p className="leading-relaxed">
          Your date of birth is used solely to verify 18+ eligibility and is never shown
          publicly. Only approximate playing areas are shared — never residential
          addresses.
        </p>
        <label htmlFor="reg-pdpa-consent" className="flex items-start gap-2.5 cursor-pointer text-foreground">
          <input
            id="reg-pdpa-consent"
            type="checkbox"
            name="pdpa_consent"
            required
            className="mt-0.5 h-4 w-4 rounded border-border accent-court"
          />
          <span className="leading-snug">
            I confirm I am 18 or older and explicitly consent to Project Rally processing
            my player profile and match records under the Sri Lanka PDPA privacy policy.
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-court px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-court-strong disabled:opacity-60"
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        <span>{pending ? "Creating account..." : "Create player account"}</span>
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-court hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

