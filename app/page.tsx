import { Suspense } from "react";
import type { Metadata } from "next";
import { FieroLanding } from "@/components/landing/fiero-landing";
import {
  GuestCta,
  GuestHeadAuth,
  SessionCta,
  SessionHeadAuth,
} from "@/components/landing/landing-ctas";

export const metadata: Metadata = {
  title: "Fiero: Play. Rank. Rise.",
  description:
    "Find players at your level in badminton, padel, pickleball and tennis, play for any reason, and climb a fair leaderboard.",
};

export default function LandingPage() {
  return (
    <FieroLanding
      headAuth={
        <Suspense fallback={<GuestHeadAuth />}>
          <SessionHeadAuth />
        </Suspense>
      }
      barCta={
        <Suspense fallback={<GuestCta small />}>
          <SessionCta small />
        </Suspense>
      }
      heroCta={
        <Suspense fallback={<GuestCta />}>
          <SessionCta />
        </Suspense>
      }
      closeCta={
        <Suspense fallback={<GuestCta withSport />}>
          <SessionCta withSport />
        </Suspense>
      }
    />
  );
}
