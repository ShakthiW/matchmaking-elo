import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChallengeForm } from "@/components/challenges/challenge-form";
import { getColomboVenues } from "@/lib/api/rally";
import { getCurrentSession, getPlayingAreas } from "@/lib/auth/session";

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
    getCurrentSession(),
    getPlayingAreas(),
    getColomboVenues("Colombo"),
  ]);

  if (!session) {
    redirect("/login");
  }

  const mode = sp.mode === "open" || !sp.opponent ? "open" : "direct";

  return (
    <ChallengeForm
      mode={mode}
      opponentId={sp.opponent}
      opponentName={sp.name}
      areas={areas}
      venues={venueData?.venues ?? []}
    />
  );
}

export default function NewChallengePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; opponent?: string; name?: string }>;
}) {
  return (
    <div className="max-w-xl mx-auto">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Badminton Singles · Matchmaking
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Arrange a match</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Propose date, time, and Colombo court. Your opponent can accept or suggest an
          alternative.
        </p>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="space-y-3">
                <div className="h-16 rounded-xl bg-surface-muted animate-pulse" />
                <div className="h-32 rounded-xl bg-surface-muted animate-pulse" />
              </div>
            }
          >
            <NewChallengeContent searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

