import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SquadForm } from "@/components/squads/squad-form";
import { getCurrentSession, getPlayingAreas } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create Squad",
};

async function NewSquadContent() {
  const [session, areas] = await Promise.all([
    getCurrentSession(),
    getPlayingAreas(),
  ]);
  if (!session) redirect("/login");
  return <SquadForm areas={areas} />;
}

export default function NewSquadPage() {
  return (
    <div className="max-w-xl mx-auto">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-court">
          Saved Colombo Squad · Free Pilot
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Create a badminton squad
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Keep your regular court crew together, invite everyone in 1 tap when posting
          weekly sessions, and track your internal Squad Elo Ladder.
        </p>
        <div className="mt-6">
          <Suspense
            fallback={
              <div className="h-48 rounded-xl bg-surface-muted animate-pulse" />
            }
          >
            <NewSquadContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

