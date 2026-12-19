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
    "Elo ratings and fair matchmaking for badminton, padel, pickleball and tennis in Colombo. Every game confirmed by both sides, every player paired at their level.",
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
