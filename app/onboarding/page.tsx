import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getCurrentSession, getPlayingAreas } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Player Onboarding",
};

async function OnboardingContent() {
  const [session, areas] = await Promise.all([
    getCurrentSession(),
    getPlayingAreas(),
  ]);

  if (!session) {
    redirect("/login");
  }

  return (
    <OnboardingWizard
      areas={areas}
      defaultName={session.profile?.display_name ?? ""}
    />
  );
}

export default function OnboardingPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Step 2 of 2 · Badminton Profile
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Set up your playing profile
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Takes 60 seconds — you&apos;ll land straight on Colombo players and courts.
        </p>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="space-y-4">
                <div className="h-24 rounded-xl bg-surface-muted animate-pulse" />
                <div className="h-36 rounded-xl bg-surface-muted animate-pulse" />
              </div>
            }
          >
            <OnboardingContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

