import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SessionForm } from "@/components/sessions/session-form";
import { FormFieldsSkeleton } from "@/components/ui/skeletons";
import { getGroups } from "@/lib/api/groups";
import { getColomboVenues } from "@/lib/api/rally";
import {
  getPlayingAreas,
  requireSession,
  resolveActiveSport,
} from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Host Group Session",
};

async function NewSessionContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ group?: string }>;
}) {
  const [sp, session, areas, venueData, myGroups] = await Promise.all([
    searchParamsPromise,
    requireSession(),
    getPlayingAreas(),
    getColomboVenues("Colombo"),
    getGroups(true),
  ]);
  const activeSport = await resolveActiveSport(session);

  return (
    <SessionForm
      areas={areas}
      venues={venueData?.venues ?? []}
      myGroups={myGroups}
      defaultGroupId={sp.group ?? ""}
      defaultSport={activeSport}
    />
  );
}

export default function NewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link
        href="/discover?tab=sessions"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Sessions</span>
      </Link>

      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Group Session Poll · Auto-Waitlist + LKR Split + Recurring
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Host a Colombo racquet session
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Replace WhatsApp thumbs-up chaos with 1-tap RSVP, automatic FIFO waitlists,
          Elo-gated spots, recurring schedules, and instant LKR court + shuttle splits.
        </p>

        <div className="mt-6">
          <Suspense fallback={<FormFieldsSkeleton rows={4} />}>
            <NewSessionContent searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
