import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SquadForm } from "@/components/squads/squad-form";
import { FormFieldsSkeleton } from "@/components/ui/skeletons";
import { getPlayingAreas, requireSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create Squad",
};

async function NewSquadContent() {
  const [, areas] = await Promise.all([requireSession(), getPlayingAreas()]);
  return <SquadForm areas={areas} />;
}

export default function NewSquadPage() {
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <Link
        href="/discover?tab=squads"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Squads</span>
      </Link>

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
          <Suspense fallback={<FormFieldsSkeleton rows={2} />}>
            <NewSquadContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

