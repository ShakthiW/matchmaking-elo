import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Info, Trophy } from "lucide-react";
import { getLeaderboard } from "@/lib/api/leaderboards";

export const metadata: Metadata = {
  title: "Ranks",
};

const SCOPES = [
  { id: "national", label: "National (SL)" },
  { id: "city", label: "City (Colombo)" },
  { id: "district", label: "District" },
  { id: "nearby", label: "Nearby (15km)" },
] as const;

const POOLS = [
  { id: "all", label: "All Pilot" },
  { id: "established", label: "Established (10+)" },
  { id: "active", label: "Active (90d)" },
  { id: "provisional", label: "Provisional" },
] as const;

async function LeaderboardContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ scope?: string; pool?: string }>;
}) {
  const sp = await searchParamsPromise;
  const scope = sp.scope ?? "national";
  const pool = sp.pool ?? "all";

  const data = await getLeaderboard({ scope, pool });

  return (
    <div className="space-y-5">
      {/* Scope & Pool Filter Bars */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Leaderboard scope" className="flex flex-wrap gap-2">
          {SCOPES.map((s) => {
            const active = scope === s.id;
            return (
              <Link
                key={s.id}
                href={`/ranks?scope=${s.id}&pool=${pool}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-court text-white shadow-sm"
                    : "border border-border bg-surface text-muted-foreground hover:text-foreground"
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </nav>

        <nav
          aria-label="Eligibility pool"
          className="flex flex-wrap gap-1 rounded-xl border border-border bg-surface p-1"
        >
          {POOLS.map((p) => {
            const active = pool === p.id;
            return (
              <Link
                key={p.id}
                href={`/ranks?scope=${scope}&pool=${p.id}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-surface-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/70 px-4 py-3 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-court shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-foreground">Shared Competition Ranking:</strong> Tied
          Elo ratings share the same rank. Players graduate from{" "}
          <span className="font-medium text-foreground">Provisional</span> to{" "}
          <span className="font-medium text-foreground">Established</span> after 10
          confirmed ranked singles matches.{" "}
          <span className="font-medium text-foreground">Active (90d)</span> requires ≥3
          ranked matches in the last 90 days.
        </p>
      </div>

      {/* Sticky Self Standing Card */}
      {data?.my_entry ? (
        <div className="rounded-2xl border border-court/40 bg-court-soft/50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-court text-white font-extrabold tabular-nums">
              {data.my_entry.rank > 0 ? `#${data.my_entry.rank}` : "—"}
            </span>
            <div>
              <p className="font-bold text-foreground">
                Your Standing · {data.my_entry.display_name}
              </p>
              <p className="text-muted-foreground capitalize">
                {data.my_entry.status} · {data.my_entry.confirmed_matches} ranked{" "}
                {data.my_entry.confirmed_matches === 1 ? "match" : "matches"}
                {data.my_entry.rank === 0
                  ? " (Not yet eligible for this filtered pool)"
                  : ""}
              </p>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <span className="block text-base font-extrabold text-foreground">
              {data.my_entry.current_rating.toLocaleString()} Elo
            </span>
            <span className="text-[11px] text-muted-foreground">
              {data.my_entry.wins}W–{data.my_entry.losses}L ({data.my_entry.win_percentage}%)
            </span>
          </div>
        </div>
      ) : null}

      {/* Leaderboard Table */}
      {!data || data.entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center space-y-2">
          <Trophy className="mx-auto h-8 w-8 text-accent-amber" aria-hidden="true" />
          <h2 className="text-base font-semibold">No eligible players in this pool yet</h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {pool === "established" || pool === "active"
              ? "Players need 10 confirmed ranked singles matches to enter the Established ladder. Switch to All Pilot or Provisional to see early Colombo standings."
              : "Complete and mutually confirm your first ranked singles match to appear on the Colombo leaderboard."}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-muted/60 text-muted-foreground">
                <tr>
                  <th className="py-3 pl-4 pr-2 font-semibold">Rank</th>
                  <th className="py-3 px-3 font-semibold">Player</th>
                  <th className="py-3 px-3 font-semibold text-right">Elo</th>
                  <th className="py-3 px-3 font-semibold text-right hidden sm:table-cell">
                    Matches
                  </th>
                  <th className="py-3 px-3 font-semibold text-right hidden sm:table-cell">
                    W–L
                  </th>
                  <th className="py-3 pl-3 pr-4 font-semibold text-right">Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.entries.map((entry) => (
                  <tr
                    key={entry.user_id}
                    className="hover:bg-surface-muted/40 transition-colors"
                  >
                    <td className="py-3.5 pl-4 pr-2 font-extrabold tabular-nums">
                      <span
                        className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-1.5 ${
                          entry.rank === 1
                            ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                            : entry.rank <= 3
                              ? "bg-court-soft text-court-strong"
                              : "text-muted-foreground"
                        }`}
                      >
                        #{entry.rank}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <Link
                        href={`/players/${entry.slug}`}
                        className="font-bold text-sm hover:text-court transition-colors block"
                      >
                        {entry.display_name}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span>{entry.city}</span>
                        <span>·</span>
                        <span
                          className={`rounded-full px-1.5 py-0.25 font-medium capitalize ${
                            entry.status === "established"
                              ? "bg-court-soft text-court-strong"
                              : "bg-surface-muted text-muted-foreground"
                          }`}
                        >
                          {entry.status}
                        </span>
                        {entry.distance_km !== undefined ? (
                          <span className="tabular-nums">· ~{entry.distance_km}km</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-extrabold text-sm tabular-nums">
                      {entry.current_rating.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right text-muted-foreground tabular-nums hidden sm:table-cell">
                      {entry.confirmed_matches}
                    </td>
                    <td className="py-3.5 px-3 text-right text-muted-foreground tabular-nums hidden sm:table-cell">
                      {entry.wins}–{entry.losses}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {(entry.recent_form ?? []).slice(-5).map((f, idx) => (
                          <span
                            key={idx}
                            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${
                              f === "W"
                                ? "bg-court-soft text-court-strong"
                                : "bg-red-500/10 text-red-600 dark:text-red-400"
                            }`}
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RanksPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; pool?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leaderboards</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tie-aware competitive badminton singles rankings powered by PostgreSQL + Redis
          Sorted Sets.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-10 rounded-full bg-surface-muted animate-pulse" />
            <div className="h-52 rounded-2xl border border-border bg-surface animate-pulse" />
          </div>
        }
      >
        <LeaderboardContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
