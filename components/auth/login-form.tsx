"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, LogIn } from "lucide-react";
import { loginAction, type ActionState } from "@/lib/actions/identity";

const initialState: ActionState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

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
        <label htmlFor="login-email" className="block text-xs font-medium">
          Email address
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="login-password" className="block text-xs font-medium">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court focus:ring-2 focus:ring-court/20"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-court px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-court-strong disabled:opacity-60"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span>{pending ? "Signing in..." : "Sign in"}</span>
      </button>

      <p className="text-center text-xs text-muted-foreground">
        New to Project Rally?{" "}
        <Link href="/register" className="font-semibold text-court hover:underline">
          Create your 18+ player account
        </Link>
      </p>
    </form>
  );
}

