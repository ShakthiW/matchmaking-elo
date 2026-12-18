import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SessionForm } from "@/components/sessions/session-form";
import { getColomboVenues } from "@/lib/api/rally";
import { getCurrentSession, getPlayingAreas } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Host Group Session",
};

async function NewSessionContent() {
  const [session, areas, venueData] = await Promise.all([
    getCurrentSession(),
    getPlayingAreas(),
    getColomboVenues("Colombo"),
  ]);

  if (!session) {
    redirect("/login");
  }

  return <SessionForm areas={areas} venues={venueData?.venues ?? []} />;
}

export default function NewSessionPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Group Session Poll · Auto-Waitlist + LKR Split
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Host a Colombo badminton session
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Replace WhatsApp thumbs-up chaos with 1-tap RSVP, automatic FIFO waitlists,
          Elo-gated spots, and instant LKR court + shuttle cost tracking.
        </p>

        <div className="mt-6">
          <Suspense
            fallback={
              <div className="h-64 rounded-xl bg-surface-muted animate-pulse" />
            }
          >
            <NewSessionContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

