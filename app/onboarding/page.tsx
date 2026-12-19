import { Suspense } from "react";
import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { FormFieldsSkeleton } from "@/components/ui/skeletons";
import {
  getPlayingAreas,
  getSignupSportsCookie,
  requireSession,
} from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Player Onboarding",
};

async function OnboardingContent() {
  const [session, areas, signupSports] = await Promise.all([
    requireSession(),
    getPlayingAreas(),
    getSignupSportsCookie(),
  ]);

  const initialSports =
    session.profile?.preferred_sports && session.profile.preferred_sports.length > 0
      ? session.profile.preferred_sports
      : signupSports;

  return (
    <OnboardingWizard
      areas={areas}
      defaultName={session.profile?.display_name ?? ""}
      defaultSports={initialSports}
    />
  );
}

export default function OnboardingPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Step 2 of 2 · Multi-Sport Player Profile
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Set up your playing profile
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Takes 60 seconds — you&apos;ll land straight on Colombo players and courts.
        </p>

        <div className="mt-6">
          <Suspense fallback={<FormFieldsSkeleton rows={3} />}>
            <OnboardingContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

