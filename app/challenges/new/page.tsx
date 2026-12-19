import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChallengeForm } from "@/components/challenges/challenge-form";
import { FormFieldsSkeleton } from "@/components/ui/skeletons";
import { getColomboVenues } from "@/lib/api/rally";
import {
  getPlayingAreas,
  requireSession,
  resolveActiveSport,
} from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "New Challenge",
};

async function NewChallengeContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ mode?: string; opponent?: string; name?: string }>;
}) {
  const [sp, session, areas, venueData] = await Promise.all([
    searchParamsPromise,
    requireSession(),
    getPlayingAreas(),
    getColomboVenues("Colombo"),
  ]);
  const activeSport = await resolveActiveSport(session);

  const mode = sp.mode === "open" || !sp.opponent ? "open" : "direct";

  return (
    <ChallengeForm
      mode={mode}
      opponentId={sp.opponent}
      opponentName={sp.name}
      areas={areas}
      venues={venueData?.venues ?? []}
      defaultSport={activeSport}
    />
  );
}

export default function NewChallengePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; opponent?: string; name?: string }>;
}) {
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <Link
        href="/discover"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Discover</span>
      </Link>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Multi-Sport · Matchmaking
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Arrange a match</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Propose date, time, and Colombo court. Your opponent can accept or suggest an
          alternative.
        </p>

        <div className="mt-6">
          <Suspense fallback={<FormFieldsSkeleton rows={3} />}>
            <NewChallengeContent searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

