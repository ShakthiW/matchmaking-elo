import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, QrCode } from "lucide-react";
import { QuickChallengeForm } from "@/components/challenges/quick-challenge-form";
import { requireSession, resolveActiveSport } from "@/lib/auth/session";
import { normalizeSportId, type SportId } from "@/lib/sports";

export const metadata: Metadata = {
  title: "Quick challenge",
};

async function FormSection() {
  const session = await requireSession();
  const active = normalizeSportId(await resolveActiveSport(session)) as SportId;
  const preferred = (session.profile?.preferred_sports ?? []).map((s) => normalizeSportId(s) as SportId);
  return <QuickChallengeForm defaultSport={active} preferredSports={preferred} />;
}

export default function QuickChallengePage() {
  return (
    <div className="mx-auto max-w-lg space-y-5">
      <Link
        href="/matches"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Matches
      </Link>
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-court-soft text-court-strong">
          <QrCode className="h-5.5 w-5.5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-black tracking-tight">Quick challenge</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Met someone at the court? Make a QR code they can scan, or send them the link.
          </p>
        </div>
      </div>
      <div className="rally-card rounded-3xl p-5 sm:p-6">
        <Suspense fallback={<div className="skeleton-box h-96 rounded-2xl" />}>
          <FormSection />
        </Suspense>
      </div>
    </div>
  );
}
