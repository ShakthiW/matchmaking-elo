import type { Metadata } from "next";
import { Trophy, Info } from "lucide-react";

export const metadata: Metadata = {
  title: "Ranks",
};

const SCOPES = ["Nearby", "City (Colombo)", "District", "National (SL)"] as const;
const POOLS = ["Active (90d)", "Lifetime", "Seasonal"] as const;

export default function RanksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leaderboards</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tie-aware competitive badminton rankings powered by PostgreSQL + Redis Sorted
          Sets.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((scope, idx) => (
            <span
              key={scope}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                idx === 1
                  ? "bg-court text-white"
                  : "border border-border bg-surface text-muted-foreground"
              }`}
            >
              {scope}
            </span>
          ))}
        </div>

        <div className="flex gap-1.5 rounded-xl border border-border bg-surface p-1">
          {POOLS.map((pool, idx) => (
            <span
              key={pool}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                idx === 0 ? "bg-surface-muted text-foreground" : "text-muted-foreground"
              }`}
            >
              {pool}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/70 px-4 py-3 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-court shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-foreground">Eligibility Rule:</strong> Players start as{" "}
          <span className="font-medium text-foreground">Provisional</span> and graduate to{" "}
          <span className="font-medium text-foreground">Established</span> after 10
          confirmed ranked singles matches. Active leaderboards require at least 3 ranked
          matches within the last 90 days.
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
        <Trophy className="mx-auto h-8 w-8 text-accent-amber" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold">Colombo Pilot Ladder Opening Soon</h2>
        <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
          Once ranked matches are confirmed in Phases 3–4, established players will appear
          here with live Elo ratings, tie-aware ranks, and your pinned position.
        </p>
      </div>
    </div>
  );
}

