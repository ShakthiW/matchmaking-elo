import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  MapPin,
  Scale,
  TrendingUp,
} from "lucide-react";
import { ConfirmDisputePanel } from "@/components/matches/confirm-dispute-panel";
import { ScoreRecorder } from "@/components/matches/score-recorder";
import { getMatchDetail } from "@/lib/api/matches";

export const metadata: Metadata = {
  title: "Match Detail",
};

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

function statusMeta(status: string, matchType: string) {
  switch (status) {
    case "rating_processed":
      return {
        label: "Officially Confirmed & Rated",
        tone: "bg-court-soft text-court-strong border-court/30",
      };
    case "confirmed":
      return {
        label: matchType === "casual" ? "Confirmed (Casual · Unranked)" : "Confirmed",
        tone: "bg-court-soft text-court-strong border-court/30",
      };
    case "awaiting_confirmation":
      return {
        label: "Score Submitted · Awaiting Opponent Confirmation",
        tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
      };
    case "disputed":
      return {
        label: "Disputed · Ratings Frozen Pending Review",
        tone: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30",
      };
    case "cancelled":
      return {
        label: "Cancelled (No Elo Change)",
        tone: "bg-surface-muted text-muted-foreground border-border",
      };
    default:
      return {
        label: "Scheduled · Ready to Play",
        tone: "bg-surface-muted text-foreground border-border",
      };
  }
}

async function MatchDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const detail = await getMatchDetail(id);

  if (!detail) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <h1 className="text-lg font-semibold">Match not found</h1>
        <Link
          href="/matches"
          className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Matches
        </Link>
      </div>
    );
  }

  const { match, participants, games, rating_transactions: txs, dispute, viewer } =
    detail;
  const sideA = participants.find((p) => p.side === "A");
  const sideB = participants.find((p) => p.side === "B");
  const badge = statusMeta(match.status, match.match_type);

  const profileSnap = match.scoring_profile_snapshot;
  const profileName = profileSnap?.name ?? match.scoring_profile_id;
  const rules = profileSnap?.rules ?? {
    best_of_games: 3,
    games_to_win: 2,
    points_per_game: 15,
    deuce_at: 14,
    max_score_cap: 21,
    interval_at: 8,
    two_point_lead_req: true,
    allow_custom_score: false,
  };

  const txByPlayer = new Map(txs.map((t) => [t.player_id, t]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/matches"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Matches</span>
        </Link>

        {match.session_id ? (
          <Link
            href={`/sessions/${match.session_id}`}
            className="text-xs font-semibold text-court hover:underline"
          >
            View Group Session →
          </Link>
        ) : null}
      </div>

      {/* Status & Matchup Banner */}
      <section className="rounded-2xl border border-border bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.tone}`}
          >
            {match.status === "rating_processed" || match.status === "confirmed" ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : match.status === "disputed" ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{badge.label}</span>
          </span>

          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide">
            {match.match_type} Singles
          </span>
        </div>

        {/* Player A vs Player B Head-to-Head */}
        <div className="grid grid-cols-11 items-center gap-3">
          {[
            { p: sideA, side: "A" },
            { p: sideB, side: "B" },
          ].map(({ p, side }, idx) => {
            const isConfirmed =
              match.status === "confirmed" || match.status === "rating_processed";
            const isWinner = isConfirmed && match.winner_side === side;
            const tx = p ? txByPlayer.get(p.user_id) : undefined;
            return (
              <div
                key={side}
                className={`${idx === 0 ? "col-span-5" : "col-span-5 col-start-7"} rounded-2xl border p-4 text-center space-y-1 ${
                  isWinner
                    ? "border-court/50 bg-court-soft/40"
                    : "border-border bg-surface-muted/40"
                }`}
              >
                {isWinner ? (
                  <Crown
                    className="mx-auto h-4 w-4 text-accent-amber"
                    aria-label="Match winner"
                  />
                ) : null}
                <Link
                  href={`/players/${p?.slug || p?.user_id || ""}`}
                  className="block text-sm sm:text-base font-bold hover:text-court truncate"
                >
                  {p?.display_name ?? `Player ${side}`}
                </Link>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {tx ? `${tx.rating_before} → ${tx.rating_after}` : `${p?.current_rating ?? 1200} Elo`}
                </p>
                {tx ? (
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      tx.rating_delta >= 0
                        ? "bg-court-soft text-court-strong"
                        : "bg-red-500/10 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {tx.rating_delta >= 0 ? `+${tx.rating_delta}` : tx.rating_delta} Elo
                  </span>
                ) : null}
              </div>
            );
          })}
          <div className="col-span-1 col-start-6 row-start-1 text-center text-xs font-extrabold text-muted-foreground">
            VS
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="grid gap-2 sm:grid-cols-3 pt-4 border-t border-border text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
            <span>{formatSLTime(match.scheduled_at)}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
            <span className="truncate">
              {match.venue_snapshot?.venue_name ?? "Colombo venue"}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
            <span>{profileName}</span>
          </p>
        </div>
      </section>

      {/* Submitted / Confirmed Game-by-Game Scoreboard */}
      {games.length > 0 ? (
        <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Game Scores</h2>
            {match.duration_minutes ? (
              <span className="text-xs text-muted-foreground tabular-nums">
                Duration: {match.duration_minutes} mins
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 text-left font-medium">Player</th>
                  {games.map((g) => (
                    <th key={g.id} className="py-2 text-center font-medium tabular-nums">
                      Game {g.game_number}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-semibold tabular-nums">
                <tr>
                  <td className="py-2.5 pr-4">{sideA?.display_name ?? "Player A"}</td>
                  {games.map((g) => (
                    <td
                      key={g.id}
                      className={`py-2.5 text-center text-sm ${
                        g.score_a > g.score_b ? "text-court font-bold" : "text-muted-foreground"
                      }`}
                    >
                      {g.score_a}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4">{sideB?.display_name ?? "Player B"}</td>
                  {games.map((g) => (
                    <td
                      key={g.id}
                      className={`py-2.5 text-center text-sm ${
                        g.score_b > g.score_a ? "text-court font-bold" : "text-muted-foreground"
                      }`}
                    >
                      {g.score_b}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {match.notes ? (
            <p className="text-xs text-muted-foreground pt-2 border-t border-border">
              <strong>Notes:</strong> {match.notes}
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Opponent Confirmation / Dispute Panel */}
      {viewer.can_confirm_or_dispute ? (
        <ConfirmDisputePanel
          matchId={match.id}
          isRanked={match.match_type === "ranked"}
        />
      ) : null}

      {/* Waiting message for submitter */}
      {match.status === "awaiting_confirmation" &&
      viewer.is_participant &&
      !viewer.can_confirm_or_dispute ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-700 dark:text-amber-300">
          You submitted this result. Ratings stay unchanged until your opponent reviews
          and confirms the score (silence never auto-confirms).
        </div>
      ) : null}

      {/* Post-Match Score Recorder */}
      {viewer.can_submit_result ? (
        <ScoreRecorder
          matchId={match.id}
          playerAName={sideA?.display_name ?? "Player A"}
          playerBName={sideB?.display_name ?? "Player B"}
          profileName={profileName}
          pointsTarget={rules.points_per_game}
          deuceAt={rules.deuce_at}
          maxCap={rules.max_score_cap}
          allowCustom={rules.allow_custom_score}
        />
      ) : null}

      {/* Official Elo Rating Settlement Ledger */}
      {txs.length > 0 ? (
        <section className="rounded-2xl border border-court/30 bg-surface p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
              <span>Elo Rating Settlement (Immutable Ledger)</span>
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[11px] text-muted-foreground font-mono">
              K={txs[0].k_factor} · {txs[0].algorithm_version}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {txs.map((t) => {
              const p = participants.find((pt) => pt.user_id === t.player_id);
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-border bg-surface-muted/50 p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{p?.display_name ?? "Player"}</span>
                    <span
                      className={`tabular-nums ${
                        t.rating_delta >= 0 ? "text-court" : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {t.rating_delta >= 0 ? `+${t.rating_delta}` : t.rating_delta}
                    </span>
                  </div>
                  <p className="text-muted-foreground tabular-nums">
                    {t.rating_before} → <strong className="text-foreground">{t.rating_after}</strong>{" "}
                    · Expected {(t.expected_score * 100).toFixed(1)}%
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Dispute Details Card */}
      {dispute ? (
        <section className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 space-y-2 text-xs">
          <h2 className="text-sm font-semibold text-red-700 dark:text-red-300">
            Active Score Dispute ({dispute.status})
          </h2>
          <p>
            <strong>Reason:</strong> {dispute.reason.replaceAll("_", " ")}
          </p>
          <p className="text-muted-foreground">{dispute.explanation}</p>
        </section>
      ) : null}
    </div>
  );
}

export default function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-48 rounded-2xl border border-border bg-surface animate-pulse" />
          <div className="h-56 rounded-2xl border border-border bg-surface animate-pulse" />
        </div>
      }
    >
      <MatchDetailContent paramsPromise={params} />
    </Suspense>
  );
}

