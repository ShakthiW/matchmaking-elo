import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <div className="max-w-lg mx-auto py-4 sm:py-8">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Colombo Badminton Pilot · 18+
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Create your player ID</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Everyone starts at 1,200 Elo. Earn your real competitive rank on court.
        </p>
        <div className="mt-6">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}

