import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import { TournamentForm } from "@/components/tournaments/tournament-form";
import { FormPageSkeleton } from "@/components/ui/skeletons";
import { getGroups } from "@/lib/api/groups";
import { getColomboVenues } from "@/lib/api/rally";
import { getCurrentSession, getPlayingAreas } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Host Knockout Tournament",
};

async function NewTournamentFormContent() {
  const [session, areas, venueData, groups] = await Promise.all([
    getCurrentSession(),
    getPlayingAreas(),
    getColomboVenues("Colombo"),
    getGroups(true),
  ]);

  if (!session) {
    return (
      <div className="rally-card rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm font-bold">Sign in to host a knockout tournament</p>
        <Link
          href="/login"
          className="btn-tactile-court inline-block rounded-xl px-5 py-2.5 text-xs font-extrabold"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const managedGroups = groups.filter(
    (g) => g.viewer_role === "owner" || g.viewer_role === "co_organizer"
  );

  return (
    <div className="rally-card rounded-2xl p-6">
      <TournamentForm
        areas={areas}
        venues={venueData?.venues ?? []}
        myGroups={managedGroups}
      />
    </div>
  );
}

export default function NewTournamentPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/discover?tab=tournaments"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Tournaments</span>
      </Link>

      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-court-strong flex items-center gap-1.5">
          <Trophy className="h-3.5 w-3.5 text-trophy" aria-hidden="true" />
          <span>Fiero Knockouts</span>
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight">
          Host a Knockout Tournament
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Create a 4, 8, 16, or 32-draw Single-Elimination bracket with automatic Elo
          seeding, top-seed Round 1 Byes, and live score auto-advancement.
        </p>
      </div>

      <Suspense fallback={<FormPageSkeleton />}>
        <NewTournamentFormContent />
      </Suspense>
    </div>
  );
}

