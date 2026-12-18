import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Crown, Info, Trophy } from "lucide-react";
import { RankTierBadge } from "@/components/ui/rank-tier-badge";
import { LeaderboardContentSkeleton } from "@/components/ui/skeletons";
import { getLeaderboard } from "@/lib/api/leaderboards";
import { requireSession } from "@/lib/auth/session";
import {
  SPORTS_LIST,
  formatIdFor,
  getSportMeta,
  isDoublesFormat,
  normalizeSportId,
} from "@/lib/sports";

export const metadata: Metadata = {
  title: "Ranks",
};

const FORMAT_KINDS = [
  { id: "singles", label: "Singles (1v1)" },
  { id: "doubles", label: "Doubles (2v2)" },
] as const;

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
  searchParamsPromise: Promise<{
    sport?: string;
    format?: string;
    scope?: string;
    pool?: string;
  }>;
}) {
  await requireSession();
  const sp = await searchParamsPromise;
  const sport = normalizeSportId(
    sp.sport ?? (sp.format?.includes("_") ? sp.format.split("_")[0] : "badminton")
  );
  const sportMeta = getSportMeta(sport);
  const kind: "singles" | "doubles" = sp.format
    ? isDoublesFormat(sp.format) || sp.format === "doubles"
      ? "doubles"
      : "singles"
    : sportMeta.defaultFormat;
  const format = formatIdFor(sport, kind);
  const isDoubles = kind === "doubles";
  const scope = sp.scope ?? "national";
  const pool = sp.pool ?? "all";

  const data = await getLeaderboard({ sport, format, scope, pool });

  return (
    <div className="space-y-5">
      {/* Multi-Sport Switcher + Singles / Doubles Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <nav
          aria-label="Sport switcher"
          className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible"
        >
          {SPORTS_LIST.map((s) => {
            const active = sport === s.id;
            const targetFmt = formatIdFor(s.id, s.defaultFormat);
            return (
              <Link
                key={s.id}
                href={`/ranks?sport=${s.id}&format=${targetFmt}&scope=${scope}&pool=${pool}`}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
                  active
                    ? "bg-hero text-hero-fg shadow-xs ring-1 ring-volt/40"
                    : "border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-court/40"
                }`}
              >
                {s.name}
              </Link>
            );
          })}
        </nav>

        <nav
          aria-label="Leaderboard format"
          className="inline-flex self-start rounded-2xl border border-border bg-surface p-1 gap-1"
        >
          {FORMAT_KINDS.map((f) => {
            const active = kind === f.id;
            const targetFmt = formatIdFor(sport, f.id);
            return (
              <Link
                key={f.id}
                href={`/ranks?sport=${sport}&format=${targetFmt}&scope=${scope}&pool=${pool}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-xl px-4 py-1.5 text-xs font-extrabold transition-colors ${
                  active
                    ? "bg-court text-court-fg shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Scope & Pool Filter Bars */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <nav
          aria-label="Leaderboard scope"
          className="flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible"
        >
          {SCOPES.map((s) => {
            const active = scope === s.id;
            return (
              <Link
                key={s.id}
                href={`/ranks?sport=${sport}&format=${format}&scope=${s.id}&pool=${pool}`}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-court text-court-fg shadow-xs"
                    : "border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-court/40"
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </nav>

        <nav
          aria-label="Eligibility pool"
          className="flex gap-1 overflow-x-auto no-scrollbar rounded-xl border border-border bg-surface p-1 sm:flex-wrap"
        >
          {POOLS.map((p) => {
            const active = pool === p.id;
            return (
              <Link
                key={p.id}
                href={`/ranks?sport=${sport}&format=${format}&scope=${scope}&pool=${p.id}`}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-court-soft text-court-strong font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sticky Self Standing Card */}
      {data?.my_entry ? (
        <div className="rally-hero rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 min-w-10 px-2 items-center justify-center rounded-xl bg-volt text-volt-fg font-black tabular-nums text-sm">
              {data.my_entry.rank > 0 ? `#${data.my_entry.rank}` : "—"}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-extrabold text-hero-fg text-sm">
                  Your Standing · {data.my_entry.display_name}
                </p>
                <RankTierBadge
                  rating={data.my_entry.current_rating}
                  compact
                  onHero
                />
              </div>
              <p className="text-hero-muted capitalize mt-0.5">
                {data.my_entry.status} · {data.my_entry.confirmed_matches} ranked{" "}
                {data.my_entry.confirmed_matches === 1 ? "match" : "matches"}
                {data.my_entry.rank === 0
                  ? " (Not yet eligible for this filtered pool)"
                  : ""}
              </p>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <span className="block text-lg font-black text-hero-fg">
              {data.my_entry.current_rating.toLocaleString()} Elo
            </span>
            <span className="text-[11px] text-volt font-bold">
              {data.my_entry.wins}W–{data.my_entry.losses}L ({data.my_entry.win_percentage}%)
            </span>
          </div>
        </div>
      ) : null}

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/70 px-4 py-3 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-court shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-foreground">Shared Competition Ranking:</strong> Tied{" "}
          {sportMeta.name} {isDoubles ? "Doubles" : "Singles"} Elo ratings share the same
          rank. Players graduate from{" "}
          <span className="font-semibold text-foreground">Provisional</span> to{" "}
          <span className="font-semibold text-foreground">Established</span> after 10
          confirmed ranked {sportMeta.name.toLowerCase()}{" "}
          {isDoubles ? "doubles" : "singles"} matches.
        </p>
      </div>

      {/* Leaderboard Table */}
      {!data || data.entries.length === 0 ? (
        <div className="rally-card rounded-2xl border-dashed p-10 text-center space-y-2">
          <Trophy className="mx-auto h-8 w-8 text-trophy" aria-hidden="true" />
          <h2 className="text-base font-bold">
            No ranked {sportMeta.name} {isDoubles ? "Doubles" : "Singles"} players in this
            pool yet
          </h2>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {pool === "established" || pool === "active"
              ? `Players need 10 confirmed ranked ${sportMeta.name.toLowerCase()} matches to enter the Established ladder. Switch to All Pilot or Provisional to see early standings.`
              : `Complete and mutually confirm your first ranked ${sportMeta.name.toLowerCase()} ${isDoubles ? "doubles" : "singles"} match to claim #1 on the leaderboard.`}
          </p>
        </div>
      ) : (
        <div className="rally-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-muted/70 text-muted-foreground">
                <tr>
                  <th className="py-3 pl-4 pr-2 font-bold">Rank</th>
                  <th className="py-3 px-3 font-bold">Player</th>
                  <th className="py-3 px-3 font-bold text-right">Elo</th>
                  <th className="py-3 px-3 font-bold text-right hidden sm:table-cell">
                    Matches
                  </th>
                  <th className="py-3 px-3 font-bold text-right hidden sm:table-cell">
                    W–L
                  </th>
                  <th className="py-3 pl-3 pr-4 font-bold text-right">Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.entries.map((entry) => (
                  <tr
                    key={entry.user_id}
                    className={`transition-colors ${
                      entry.rank === 1
                        ? "bg-trophy-soft/35 hover:bg-trophy-soft/55"
                        : "hover:bg-surface-muted/45"
                    }`}
                  >
                    <td className="py-3.5 pl-4 pr-2 font-black tabular-nums">
                      <span
                        className={`inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-xl px-2 ${
                          entry.rank === 1
                            ? "bg-trophy text-[#141004]"
                            : entry.rank === 2
                              ? "bg-court text-court-fg"
                              : entry.rank === 3
                                ? "bg-smash text-smash-fg"
                                : "bg-surface-muted text-muted-foreground"
                        }`}
                      >
                        {entry.rank === 1 ? (
                          <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : null}
                        <span>#{entry.rank}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/players/${entry.slug}`}
                          className="font-extrabold text-sm hover:text-court-strong transition-colors"
                        >
                          {entry.display_name}
                        </Link>
                        <RankTierBadge rating={entry.current_rating} compact />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                        <span>{entry.city}</span>
                        <span>·</span>
                        <span className="capitalize font-medium">{entry.status}</span>
                        {entry.distance_km !== undefined ? (
                          <span className="tabular-nums">· ~{entry.distance_km}km</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-base tabular-nums">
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
                            className={`inline-flex h-5.5 w-5.5 items-center justify-center rounded-md text-[10px] font-extrabold ${
                              f === "W"
                                ? "bg-court-soft text-court-strong"
                                : "bg-smash-soft text-smash"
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
  searchParams: Promise<{
    sport?: string;
    format?: string;
    scope?: string;
    pool?: string;
  }>;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-court-strong">
            Fiero Global Racquet Ladders · Season 1
          </p>
          <h1 className="mt-0.5 text-2xl font-black tracking-tight sm:text-3xl">
            Leaderboards
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Separate Elo ladders for Badminton, Padel, Pickleball &amp; Tennis — Singles
            and Doubles — powered by PostgreSQL + Redis Sorted Sets.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-trophy-soft px-3 py-1.5 text-xs font-extrabold text-trophy">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>4 Sports · Zero-Sum Elo</span>
        </span>
      </div>

      <Suspense fallback={<LeaderboardContentSkeleton />}>
        <LeaderboardContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
