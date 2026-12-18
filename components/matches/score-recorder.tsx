"use client";

import { useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Send, Trophy } from "lucide-react";
import { submitMatchResultAction } from "@/lib/actions/matches";

type GameDraft = {
  scoreA: string;
  scoreB: string;
};

export function ScoreRecorder({
  matchId,
  playerAName,
  playerBName,
  profileName,
  pointsTarget,
  deuceAt,
  maxCap,
  allowCustom,
}: {
  matchId: string;
  playerAName: string;
  playerBName: string;
  profileName: string;
  pointsTarget: number;
  deuceAt: number;
  maxCap: number;
  allowCustom: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [games, setGames] = useState<GameDraft[]>([
    { scoreA: "", scoreB: "" },
    { scoreA: "", scoreB: "" },
  ]);
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  // Compute live games won to automatically reveal/hide Game 3
  let wonA = 0;
  let wonB = 0;
  for (const g of games) {
    const a = Number(g.scoreA);
    const b = Number(g.scoreB);
    if (g.scoreA !== "" && g.scoreB !== "" && Number.isFinite(a) && Number.isFinite(b)) {
      if (a > b) wonA++;
      else if (b > a) wonB++;
    }
  }
  const needsGame3 = wonA === 1 && wonB === 1;
  const visibleGames =
    needsGame3 && games.length < 3
      ? [...games, { scoreA: "", scoreB: "" }]
      : !needsGame3 && games.length === 3 && games[2].scoreA === "" && games[2].scoreB === ""
        ? games.slice(0, 2)
        : games;

  function updateCell(idx: number, side: "scoreA" | "scoreB", val: string) {
    if (feedback.error) setFeedback({});
    setGames((prev) => {
      const next = [...prev];
      while (next.length <= idx) next.push({ scoreA: "", scoreB: "" });
      next[idx] = { ...next[idx], [side]: val };
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = visibleGames
      .filter((g) => g.scoreA.trim() !== "" || g.scoreB.trim() !== "")
      .map((g, i) => ({
        game_number: i + 1,
        score_a: Number(g.scoreA),
        score_b: Number(g.scoreB),
      }));

    if (cleaned.length < (allowCustom ? 1 : 2)) {
      setFeedback({ error: "Enter scores for all completed games before submitting." });
      return;
    }

    startTransition(async () => {
      const res = await submitMatchResultAction(matchId, {
        games: cleaned,
        duration_minutes: duration ? Number(duration) : null,
        notes,
      });
      setFeedback(res);
    });
  }

  const previewWinner =
    wonA >= 2 ? playerAName : wonB >= 2 ? playerBName : null;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-court/30 bg-surface p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold tracking-tight">Record Match Score</h2>
          <p className="text-xs text-muted-foreground">
            {profileName}
            {!allowCustom
              ? ` · Target ${pointsTarget}, 2-pt lead from ${deuceAt}–${deuceAt}, cap ${maxCap}`
              : " · Flexible recreational scoring"}
          </p>
        </div>
        {previewWinner ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-court-soft px-3 py-1 text-xs font-semibold text-court-strong">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {previewWinner} ({wonA}–{wonB})
            </span>
          </span>
        ) : null}
      </div>

      {feedback.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{feedback.error}</span>
        </div>
      ) : null}
      {feedback.success ? (
        <div className="flex items-start gap-2 rounded-xl border border-court/30 bg-court-soft p-3 text-xs text-court-strong">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{feedback.success}</span>
        </div>
      ) : null}

      {/* Scoreboard Grid */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-muted-foreground px-1">
          <span className="col-span-3">Game</span>
          <span className="col-span-4 text-center truncate">{playerAName}</span>
          <span className="col-span-1 text-center">–</span>
          <span className="col-span-4 text-center truncate">{playerBName}</span>
        </div>

        {visibleGames.map((g, idx) => (
          <div key={idx} className="grid grid-cols-12 items-center gap-2">
            <span className="col-span-3 text-xs font-semibold">Game {idx + 1}</span>
            <input
              type="number"
              min={0}
              max={allowCustom ? 99 : maxCap}
              inputMode="numeric"
              aria-label={`Game ${idx + 1} score for ${playerAName}`}
              placeholder="0"
              value={g.scoreA}
              onChange={(e) => updateCell(idx, "scoreA", e.target.value)}
              className="col-span-4 rounded-xl border border-border bg-background px-3 py-2.5 text-center text-base font-bold tabular-nums outline-none focus:border-court focus:ring-2 focus:ring-court/20"
            />
            <span className="col-span-1 text-center text-muted-foreground font-bold">
              :
            </span>
            <input
              type="number"
              min={0}
              max={allowCustom ? 99 : maxCap}
              inputMode="numeric"
              aria-label={`Game ${idx + 1} score for ${playerBName}`}
              placeholder="0"
              value={g.scoreB}
              onChange={(e) => updateCell(idx, "scoreB", e.target.value)}
              className="col-span-4 rounded-xl border border-border bg-background px-3 py-2.5 text-center text-base font-bold tabular-nums outline-none focus:border-court focus:ring-2 focus:ring-court/20"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3 pt-2">
        <div className="space-y-1">
          <label htmlFor="match-dur" className="block text-xs text-muted-foreground">
            Duration (mins, optional)
          </label>
          <input
            id="match-dur"
            type="number"
            min={5}
            max={240}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g., 35"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs tabular-nums outline-none focus:border-court"
          />
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="match-notes" className="block text-xs text-muted-foreground">
            Match notes (optional)
          </label>
          <input
            id="match-notes"
            type="text"
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Close 3rd set on Court 2!"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-court"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-court px-5 py-3 text-sm font-semibold text-white hover:bg-court-strong transition-colors disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>
          {pending ? "Submitting score..." : "Submit Result for Opponent Confirmation"}
        </span>
      </button>
    </form>
  );
}

