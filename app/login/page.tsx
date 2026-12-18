import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto py-4 sm:py-8">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Project Rally
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sign in to challenge Colombo players, log matches, and track your Elo.
        </p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

