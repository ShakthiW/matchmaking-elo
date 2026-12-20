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
  MessageCircle,
  Scale,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ConfirmDisputePanel } from "@/components/matches/confirm-dispute-panel";
import { ScoreRecorder } from "@/components/matches/score-recorder";
import { ShareMatchResultButton } from "@/components/matches/share-result-button";
import { getEloTier } from "@/components/ui/rank-tier-badge";
import { MatchDetailSkeleton } from "@/components/ui/skeletons";
import { getMatchConversation } from "@/lib/api/chat";
import { getMatchDetail } from "@/lib/api/matches";
import { requireSession } from "@/lib/auth/session";
import { getSportMeta, isDoublesFormat } from "@/lib/sports";

function estimateZeroSumStakes(ratingA: number, ratingB: number, k = 32) {
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const winDeltaA = Math.max(1, Math.round(k * (1 - expectedA)));
  const winDeltaB = Math.max(1, Math.round(k * expectedA));
  return { winDeltaA, winDeltaB };
}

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
        tone: "bg-volt text-volt-fg border-transparent",
      };
    case "confirmed":
      return {
        label: matchType === "casual" ? "Confirmed (Casual · Unranked)" : "Confirmed",
        tone: "bg-volt text-volt-fg border-transparent",
      };
    case "awaiting_confirmation":
      return {
        label: "Score Submitted · Awaiting Opponent Confirmation",
        tone: "bg-trophy text-[#141004] border-transparent",
      };
    case "disputed":
      return {
        label: "Disputed · Ratings Frozen Pending Review",
        tone: "bg-smash text-smash-fg border-transparent",
      };
    case "cancelled":
      return {
        label: "Cancelled (No Rating Change)",
        tone: "bg-white/15 text-hero-fg border-white/20",
      };
    default:
      return {
        label: "Scheduled · Ready to Play",
        tone: "bg-white/15 text-hero-fg border-white/20",
      };
  }
}

async function MatchDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const [, { id }] = await Promise.all([requireSession(), paramsPromise]);
  const [detail, chat] = await Promise.all([getMatchDetail(id), getMatchConversation(id)]);

  if (!detail) {
    return (
      <div className="rally-card rounded-2xl p-10 text-center space-y-3">
        <h1 className="text-lg font-bold">Match not found</h1>
        <Link
          href="/matches"
          className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold"
        >
          Back to Matches
        </Link>
      </div>
    );
  }

  const { match, participants, games, rating_transactions: txs, dispute, viewer } =
    detail;
  const sportMeta = getSportMeta(match.sport_id);
  const sideAPlayers = participants.filter((p) => p.side === "A");
  const sideBPlayers = participants.filter((p) => p.side === "B");
  const isDoubles =
    isDoublesFormat(match.format_id) ||
    sideAPlayers.length > 1 ||
    sideBPlayers.length > 1;
  const sideALabel =
    sideAPlayers.length > 0
      ? sideAPlayers.map((p) => p.display_name).join(" & ")
      : "Side A";
  const sideBLabel =
    sideBPlayers.length > 0
      ? sideBPlayers.map((p) => p.display_name).join(" & ")
      : "Side B";
  const sideAShort =
    sideAPlayers.length > 0
      ? sideAPlayers.map((p) => p.display_name.split(" ")[0]).join(" & ")
      : "Side A";
  const sideBShort =
    sideBPlayers.length > 0
      ? sideBPlayers.map((p) => p.display_name.split(" ")[0]).join(" & ")
      : "Side B";
  const avgEloA =
    sideAPlayers.length > 0
      ? Math.round(
          sideAPlayers.reduce((sum, p) => sum + p.current_rating, 0) / sideAPlayers.length
        )
      : 1200;
  const avgEloB =
    sideBPlayers.length > 0
      ? Math.round(
          sideBPlayers.reduce((sum, p) => sum + p.current_rating, 0) / sideBPlayers.length
        )
      : 1200;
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
  const isFinalized =
    match.status === "confirmed" || match.status === "rating_processed";
  const isRanked = match.match_type === "ranked";
  const sideAProv = sideAPlayers.some((p) => p.rating_status === "provisional");
  const sideBProv = sideBPlayers.some((p) => p.rating_status === "provisional");
  const estK =
    sideAPlayers.length > 0 && sideBPlayers.length > 0
      ? sideAProv && sideBProv
        ? 40
        : sideAProv || sideBProv
          ? 32
          : 24
      : 32;
  const stakes =
    !isFinalized && isRanked && sideAPlayers.length > 0 && sideBPlayers.length > 0
      ? estimateZeroSumStakes(avgEloA, avgEloB, estK)
      : null;

  const tierUpPlayer = txs.find(
    (t) =>
      t.rating_delta > 0 &&
      getEloTier(t.rating_after).id !== getEloTier(t.rating_before).id
  );
  const tierUpInfo = tierUpPlayer
    ? {
        name:
          participants.find((p) => p.user_id === tierUpPlayer.player_id)
            ?.display_name ?? "Player",
        tier: getEloTier(tierUpPlayer.rating_after),
        after: tierUpPlayer.rating_after,
      }
    : null;

  const winnerPlayers =
    match.winner_side === "A"
      ? sideAPlayers
      : match.winner_side === "B"
        ? sideBPlayers
        : [];
  const winnerLabel =
    match.winner_side === "A" ? sideALabel : match.winner_side === "B" ? sideBLabel : "";
  const loserLabel =
    match.winner_side === "A" ? sideBLabel : match.winner_side === "B" ? sideALabel : "";
  const scoreLine = games.map((g) => `${g.score_a}-${g.score_b}`).join(", ");
  const winnerTx = winnerPlayers[0] ? txByPlayer.get(winnerPlayers[0].user_id) : undefined;
  const shareSummary =
    isFinalized && winnerLabel && loserLabel
      ? `🏸 Fiero · ${isRanked ? "Ranked" : "Casual"} ${isDoubles ? "Doubles" : "Singles"} · ${profileName}\n👑 ${winnerLabel} def. ${loserLabel} (${scoreLine})${
          winnerTx
            ? `\n⚡ ${isDoubles ? "Doubles rating" : "Rating"}: +${winnerTx.rating_delta} each`
            : ""
        }\n📍 ${match.venue_snapshot?.venue_name ?? "Colombo"}`
      : "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/matches"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Matches</span>
        </Link>

        {match.tournament_id ? (
          <Link
            href={`/tournaments/${match.tournament_id}`}
            className="text-xs font-extrabold text-trophy hover:underline"
          >
            View Tournament Bracket →
          </Link>
        ) : match.session_id ? (
          <Link
            href={`/sessions/${match.session_id}`}
            className="text-xs font-extrabold text-court-strong hover:underline"
          >
            View Group Session →
          </Link>
        ) : chat ? (
          <Link
            href={`/messages/${chat.id}`}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
              chat.can_post ? "btn-tactile-court" : "border border-border text-muted-foreground hover:bg-surface-muted"
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{chat.can_post ? "Open chat" : "View chat"}</span>
            {chat.unread > 0 ? (
              <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-smash px-1 text-[10px] font-black text-smash-fg tabular-nums">
                {chat.unread > 9 ? "9+" : chat.unread}
              </span>
            ) : null}
          </Link>
        ) : null}
      </div>

      {/* Floodlit Stadium Head-to-Head Matchup Banner */}
      <section className="rally-hero rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${badge.tone}`}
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

          <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-hero-fg">
            {sportMeta.name} · {match.match_type} {isDoubles ? "Doubles 2v2" : "Singles"}
            {match.round_number ? ` · Round ${match.round_number}` : ""}
          </span>
        </div>

        {/* Side A vs Side B Head-to-Head (1v1 or 2v2 Doubles) */}
        <div className="grid grid-cols-11 items-center gap-3">
          {[
            { players: sideAPlayers, avgElo: avgEloA, side: "A" },
            { players: sideBPlayers, avgElo: avgEloB, side: "B" },
          ].map(({ players, avgElo, side }, idx) => {
            const isConfirmed =
              match.status === "confirmed" || match.status === "rating_processed";
            const isWinner = isConfirmed && match.winner_side === side;
            const sideDelta = players[0] ? txByPlayer.get(players[0].user_id)?.rating_delta : undefined;
            return (
              <div
                key={side}
                className={`${idx === 0 ? "col-span-5" : "col-span-5 col-start-7"} rounded-2xl border p-4 text-center space-y-2 ${
                  isWinner
                    ? "border-volt/60 bg-white/12"
                    : "border-white/15 bg-white/6"
                }`}
              >
                {isWinner ? (
                  <Crown
                    className="mx-auto h-4.5 w-4.5 text-trophy"
                    aria-label="Match winner"
                  />
                ) : null}
                <div className="space-y-1">
                  {players.map((p) => {
                    const tx = txByPlayer.get(p.user_id);
                    return (
                      <div key={p.user_id}>
                        <Link
                          href={`/players/${p.slug || p.user_id}`}
                          className="block text-sm sm:text-base font-extrabold text-hero-fg hover:text-volt truncate"
                        >
                          {p.display_name}
                        </Link>
                        <p className="text-[11px] text-hero-muted tabular-nums">
                          {tx
                            ? `${tx.rating_before} → ${tx.rating_after}`
                            : `${p.current_rating} rating`}
                        </p>
                      </div>
                    );
                  })}
                </div>
                {isDoubles ? (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-hero-muted tabular-nums">
                    Team avg {avgElo}
                  </p>
                ) : null}
                {sideDelta !== undefined ? (
                  <span
                    className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                      sideDelta >= 0
                        ? "bg-volt text-volt-fg"
                        : "bg-smash text-smash-fg"
                    }`}
                  >
                    {sideDelta >= 0 ? `+${sideDelta}` : sideDelta} pts{isDoubles ? " each" : ""}
                  </span>
                ) : null}
              </div>
            );
          })}
          <div className="col-span-1 col-start-6 row-start-1 text-center text-xs font-black text-volt">
            VS
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="grid gap-2 sm:grid-cols-3 pt-4 border-t border-white/15 text-xs text-hero-muted">
          <p className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
            <span>{formatSLTime(match.scheduled_at)}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
            <span className="truncate">
              {match.venue_snapshot?.venue_name ?? "Colombo venue"}
            </span>
          </p>
          <p className="flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-volt shrink-0" aria-hidden="true" />
            <span>{profileName}</span>
          </p>
        </div>

        {stakes ? (
          <div className="rounded-xl border border-volt/30 bg-white/8 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-volt flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Ranked {isDoubles ? "Doubles " : ""}Rating Stakes (K={estK})
              </span>
            </span>
            <span className="text-hero-fg tabular-nums">
              {sideAShort} win: <strong>+{stakes.winDeltaA}{isDoubles ? " each" : ""}</strong> ·{" "}
              {sideBShort} win: <strong>+{stakes.winDeltaB}{isDoubles ? " each" : ""}</strong>
            </span>
          </div>
        ) : null}

        {isFinalized && shareSummary ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {tierUpInfo ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-trophy px-3 py-1 text-xs font-extrabold text-[#141004]">
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Tier Up! {tierUpInfo.name} reached {tierUpInfo.tier.name} ({tierUpInfo.after})
                </span>
              </span>
            ) : (
              <span className="text-xs text-hero-muted">
                {isDoubles
                  ? "Result verified by both teams"
                  : "Result verified by both players"}
              </span>
            )}
            <ShareMatchResultButton summaryText={shareSummary} />
          </div>
        ) : null}
      </section>

      {/* Submitted / Confirmed Game-by-Game Scoreboard */}
      {games.length > 0 ? (
        <section className="rally-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">{sportMeta.unitLabel} Scores</h2>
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
                  <th className="py-2 text-left font-bold">
                    {isDoubles ? "Team" : "Player"}
                  </th>
                  {games.map((g) => (
                    <th key={g.id} className="py-2 text-center font-bold tabular-nums">
                      {sportMeta.unitLabel} {g.game_number}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-semibold tabular-nums">
                <tr>
                  <td className="py-2.5 pr-4 font-bold">{sideALabel}</td>
                  {games.map((g) => (
                    <td key={g.id} className="py-2.5 text-center">
                      <span
                        className={`inline-flex min-w-8 justify-center rounded-lg px-2 py-0.5 text-sm ${
                          g.score_a > g.score_b
                            ? "bg-court-soft text-court-strong font-black"
                            : "text-muted-foreground"
                        }`}
                      >
                        {g.score_a}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-bold">{sideBLabel}</td>
                  {games.map((g) => (
                    <td key={g.id} className="py-2.5 text-center">
                      <span
                        className={`inline-flex min-w-8 justify-center rounded-lg px-2 py-0.5 text-sm ${
                          g.score_b > g.score_a
                            ? "bg-court-soft text-court-strong font-black"
                            : "text-muted-foreground"
                        }`}
                      >
                        {g.score_b}
                      </span>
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

      {/* Waiting message for submitting side */}
      {match.status === "awaiting_confirmation" &&
      viewer.is_participant &&
      !viewer.can_confirm_or_dispute ? (
        <div className="rounded-2xl border border-trophy/35 bg-trophy-soft p-4 text-xs font-medium text-trophy">
          {isDoubles
            ? "Your team submitted this score. Ratings stay unchanged until an opposing player reviews and confirms (teammates cannot confirm; silence never auto-confirms)."
            : "You submitted this result. Ratings stay unchanged until your opponent reviews and confirms the score (silence never auto-confirms)."}
        </div>
      ) : null}

      {/* Post-Match Score Recorder */}
      {viewer.can_submit_result ? (
        <ScoreRecorder
          matchId={match.id}
          playerAName={sideALabel}
          playerBName={sideBLabel}
          profileName={profileName}
          pointsTarget={rules.points_per_game}
          deuceAt={rules.deuce_at}
          maxCap={rules.max_score_cap}
          allowCustom={rules.allow_custom_score}
          gamesToWin={rules.games_to_win}
          unitLabel={sportMeta.unitLabel}
        />
      ) : null}

      {/* Official Rating Settlement Ledger */}
      {txs.length > 0 ? (
        <section className="rally-card rounded-2xl border-court/35 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
              <span>Rating Settlement (Immutable Ledger)</span>
            </h2>
            <span className="shrink-0 whitespace-nowrap text-[11px] text-muted-foreground font-mono">
              K={txs[0].k_factor}
              {txs[0].margin_multiplier !== 1 ? ` · ×${txs[0].margin_multiplier.toFixed(2)}` : ""} ·{" "}
              {txs[0].algorithm_version}
            </span>
          </div>
          <MarginNote multiplier={txs[0].margin_multiplier} />

          <div className="grid gap-3 sm:grid-cols-2">
            {txs.map((t) => {
              const p = participants.find((pt) => pt.user_id === t.player_id);
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-border bg-surface-muted/50 p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{p?.display_name ?? "Player"}</span>
                    <span
                      className={`tabular-nums font-extrabold ${
                        t.rating_delta >= 0 ? "text-court-strong" : "text-smash"
                      }`}
                    >
                      {t.rating_delta >= 0 ? `+${t.rating_delta}` : t.rating_delta}
                    </span>
                  </div>
                  <p className="text-muted-foreground tabular-nums">
                    {t.rating_before} →{" "}
                    <strong className="text-foreground">{t.rating_after}</strong> · Expected{" "}
                    {(t.expected_score * 100).toFixed(1)}%
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Dispute Details Card */}
      {dispute ? (
        <section className="rounded-2xl border border-smash/35 bg-smash-soft p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-smash">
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
    <Suspense fallback={<MatchDetailSkeleton />}>
      <MatchDetailContent paramsPromise={params} />
    </Suspense>
  );
}

// Explains the score-margin adjustment in plain words, when it made a
// noticeable difference (5% or more). Older ledger rows are exactly x1.
function MarginNote({ multiplier }: { multiplier: number }) {
  const pct = Math.round(Math.abs(multiplier - 1) * 100);
  if (pct < 5) return null;
  const text =
    multiplier < 1
      ? `Close match, so ratings moved ${pct}% less than usual.`
      : `One-sided result, so ratings moved ${pct}% more than usual.`;
  return <p className="text-xs text-muted-foreground">{text}</p>;
}
