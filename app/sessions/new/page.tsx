import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SessionForm } from "@/components/sessions/session-form";
import { getGroups } from "@/lib/api/groups";
import { getColomboVenues } from "@/lib/api/rally";
import { getCurrentSession, getPlayingAreas } from "@/lib/auth/session";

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
    getCurrentSession(),
    getPlayingAreas(),
    getColomboVenues("Colombo"),
    getGroups(true),
  ]);

  if (!session) {
    redirect("/login");
  }

  return (
    <SessionForm
      areas={areas}
      venues={venueData?.venues ?? []}
      myGroups={myGroups}
      defaultGroupId={sp.group ?? ""}
    />
  );
}

export default function NewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Group Session Poll · Auto-Waitlist + LKR Split + Recurring
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Host a Colombo badminton session
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Replace WhatsApp thumbs-up chaos with 1-tap RSVP, automatic FIFO waitlists,
          Elo-gated spots, recurring schedules, and instant LKR court + shuttle splits.
        </p>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="h-64 rounded-xl bg-surface-muted animate-pulse" />
            }
          >
            <NewSessionContent searchParamsPromise={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
