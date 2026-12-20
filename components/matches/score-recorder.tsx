"use client";

import { useRef, useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  Send,
  Trophy,
  Zap,
} from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import { submitMatchResultAction } from "@/lib/actions/matches";

type GameDraft = {
  scoreA: string;
  scoreB: string;
};

function validateBadmintonGame(
  rawA: string,
  rawB: string,
  pointsTarget: number,
  deuceAt: number,
  maxCap: number,
  allowCustom: boolean
): { state: "empty" | "valid" | "invalid"; winner?: "A" | "B"; hint?: string } {
  if (rawA.trim() === "" && rawB.trim() === "") return { state: "empty" };
  if (rawA.trim() === "" || rawB.trim() === "") {
    return { state: "invalid", hint: "Enter both players' scores." };
  }
  const a = Number(rawA);
  const b = Number(rawB);
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) {
    return { state: "invalid", hint: "Use whole numbers (0 or higher)." };
  }
  if (a === b) {
    return { state: "invalid", hint: "Games/sets cannot end in a tie." };
  }
  const high = Math.max(a, b);
  const low = Math.min(a, b);
  const winner: "A" | "B" = a > b ? "A" : "B";

  if (allowCustom) {
    return { state: "valid", winner };
  }

  if (high > maxCap) {
    return { state: "invalid", hint: `Max score cap is ${maxCap}.` };
  }
  if (high < pointsTarget) {
    return {
      state: "invalid",
      hint: `Winner must reach at least ${pointsTarget} points.`,
    };
  }
  if (high === pointsTarget && low >= deuceAt) {
    return {
      state: "invalid",
      hint: `At ${deuceAt}–${deuceAt}, win by 2 points (or reach cap ${maxCap}).`,
    };
  }
  if (high > pointsTarget && high < maxCap && high - low !== 2) {
    return {
      state: "invalid",
      hint: `Extra-point games must finish with a 2-point lead (cap ${maxCap}).`,
    };
  }
  if (high === maxCap && high - low > 2 && low < maxCap - 2) {
    return {
      state: "invalid",
      hint: `Cap score ${maxCap} only applies after deuce (${maxCap - 1}–${maxCap - 2} or ${maxCap - 1}–${maxCap - 1}).`,
    };
  }

  return { state: "valid", winner };
}

function shortSideLabel(full: string) {
  return full
    .split("&")
    .map((part) => part.trim().split(/\s+/)[0] || part.trim())
    .filter(Boolean)
    .join(" & ");
}

export function ScoreRecorder({
  matchId,
  playerAName,
  playerBName,
  profileName,
  pointsTarget,
  deuceAt,
  maxCap,
  allowCustom,
  gamesToWin = 2,
  unitLabel = "Game",
}: {
  matchId: string;
  playerAName: string;
  playerBName: string;
  profileName: string;
  pointsTarget: number;
  deuceAt: number;
  maxCap: number;
  allowCustom: boolean;
  gamesToWin?: number;
  unitLabel?: "Game" | "Set";
}) {
  const [pending, startTransition] = useTransition();
  const [games, setGames] = useState<GameDraft[]>(() =>
    gamesToWin === 1
      ? [{ scoreA: "", scoreB: "" }]
      : [
          { scoreA: "", scoreB: "" },
          { scoreA: "", scoreB: "" },
        ]
  );
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const shortA = shortSideLabel(playerAName);
  const shortB = shortSideLabel(playerBName);

  // Compute live validations & games won
  const validations = games.map((g) =>
    validateBadmintonGame(
      g.scoreA,
      g.scoreB,
      pointsTarget,
      deuceAt,
      maxCap,
      allowCustom
    )
  );

  let wonA = 0;
  let wonB = 0;
  for (const v of validations) {
    if (v.state === "valid") {
      if (v.winner === "A") wonA++;
      else if (v.winner === "B") wonB++;
    }
  }

  const needsGame3 = gamesToWin > 1 && wonA === 1 && wonB === 1;
  const visibleCount =
    gamesToWin === 1
      ? 1
      : needsGame3
        ? 3
        : games.length === 3 && games[2].scoreA === "" && games[2].scoreB === ""
          ? 2
          : games.length;
  const visibleGames: GameDraft[] = Array.from({ length: visibleCount }, (_, i) =>
    games[i] ?? { scoreA: "", scoreB: "" }
  );
  const visibleValidations = visibleGames.map((g) =>
    validateBadmintonGame(
      g.scoreA,
      g.scoreB,
      pointsTarget,
      deuceAt,
      maxCap,
      allowCustom
    )
  );

  const hasAnyInvalid = visibleValidations.some((v) => v.state === "invalid");
  const validGamesCount = visibleValidations.filter((v) => v.state === "valid").length;
  const matchDecided = allowCustom
    ? validGamesCount >= 1
    : wonA === gamesToWin || wonB === gamesToWin;

  function updateCell(idx: number, side: "scoreA" | "scoreB", val: string) {
    if (feedback.error) setFeedback({});
    setGames((prev) => {
      const next = [...prev];
      while (next.length <= idx) next.push({ scoreA: "", scoreB: "" });
      next[idx] = { ...next[idx], [side]: val };
      return next;
    });
  }

  function stepCell(idx: number, side: "scoreA" | "scoreB", delta: number) {
    const cur = visibleGames[idx]?.[side] ?? "";
    const num = cur === "" ? 0 : Number(cur);
    const limit = allowCustom ? 99 : maxCap;
    const nextVal = Math.max(0, Math.min(limit, (Number.isFinite(num) ? num : 0) + delta));
    updateCell(idx, side, String(nextVal));
  }

  function quickWin(idx: number, winner: "A" | "B") {
    if (feedback.error) setFeedback({});
    const targetStr = String(pointsTarget);
    setGames((prev) => {
      const next = [...prev];
      while (next.length <= idx) next.push({ scoreA: "", scoreB: "" });
      next[idx] =
        winner === "A"
          ? { scoreA: targetStr, scoreB: next[idx].scoreB }
          : { scoreA: next[idx].scoreA, scoreB: targetStr };
      return next;
    });
    // Auto-focus loser's input for 1-thumb speed
    const loserKey = `${idx}-${winner === "A" ? "B" : "A"}`;
    window.setTimeout(() => {
      inputRefs.current[loserKey]?.focus();
      inputRefs.current[loserKey]?.select();
    }, 20);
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

    if (cleaned.length < (allowCustom ? 1 : 2) || hasAnyInvalid || !matchDecided) {
      setFeedback({
        error: "Complete valid scores for all games until a winner reaches 2 games.",
      });
      return;
    }

    startTransition(async () => {
      const res = await submitMatchResultAction(matchId, {
        games: cleaned,
        duration_minutes: duration ? Number(duration) : null,
        notes,
      });
      setFeedback(res);
      if (res.error) {
        emitToast({
          title: "Score validation failed",
          description: res.error,
          tone: "error",
        });
      } else if (res.success) {
        emitToast({
          title: "Score sent for confirmation!",
          description: "Your opponent has been notified to confirm and update ratings.",
          tone: "success",
        });
      }
    });
  }

  const previewWinner =
    wonA >= 2 ? playerAName : wonB >= 2 ? playerBName : null;

  return (
    <form
      onSubmit={handleSubmit}
      className="rally-card rounded-2xl border-court/35 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold tracking-tight flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-court" aria-hidden="true" />
            <span>Quick Courtside Score Recorder</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {profileName}
            {!allowCustom
              ? ` · Target ${pointsTarget}, 2-pt lead from ${deuceAt}–${deuceAt}, cap ${maxCap}`
              : " · Flexible recreational scoring"}
          </p>
        </div>
        {previewWinner ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-volt px-3 py-1 text-xs font-extrabold text-volt-fg">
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
          className="flex items-start gap-2 rounded-xl border border-smash/35 bg-smash-soft p-3 text-xs text-smash"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{feedback.error}</span>
        </div>
      ) : null}
      {feedback.success ? (
        <div className="flex items-start gap-2 rounded-xl border border-court/30 bg-court-soft p-3 text-xs font-semibold text-court-strong">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{feedback.success}</span>
        </div>
      ) : null}

      {/* Scoreboard Rows with 1-Tap Quick-Win Chips & ± Steppers */}
      <div className="space-y-3">
        {visibleGames.map((g, idx) => {
          const val = visibleValidations[idx];
          return (
            <div
              key={idx}
              className={`rounded-2xl border p-3.5 space-y-2.5 transition-colors ${
                val.state === "valid"
                  ? "border-court/45 bg-court-soft/25"
                  : val.state === "invalid"
                    ? "border-smash/45 bg-smash-soft/30"
                    : "border-border bg-surface-muted/40"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold flex items-center gap-1.5">
                  <span>
                    {unitLabel} {idx + 1}
                  </span>
                  {val.state === "valid" ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-court"
                      aria-label="Valid game score"
                    />
                  ) : null}
                </span>

                {/* 1-Tap Winner Target Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => quickWin(idx, "A")}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-bold hover:border-court hover:text-court-strong transition-colors cursor-pointer"
                  >
                    {shortA} wins {pointsTarget}
                  </button>
                  <button
                    type="button"
                    onClick={() => quickWin(idx, "B")}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-bold hover:border-court hover:text-court-strong transition-colors cursor-pointer"
                  >
                    {shortB} wins {pointsTarget}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-11 items-center gap-2">
                {/* Side A stepper + input */}
                <div className="col-span-5 space-y-1">
                  <label
                    htmlFor={`game-${idx + 1}-a`}
                    className="block text-[11px] font-semibold text-muted-foreground truncate text-center"
                  >
                    {playerAName}
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepCell(idx, "scoreA", -1)}
                      aria-label={`Decrease Game ${idx + 1} score for ${playerAName}`}
                      className="flex h-10 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-muted cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <input
                      ref={(el) => {
                        inputRefs.current[`${idx}-A`] = el;
                      }}
                      id={`game-${idx + 1}-a`}
                      name={`game_${idx + 1}_a`}
                      type="number"
                      min={0}
                      max={allowCustom ? 99 : maxCap}
                      inputMode="numeric"
                      placeholder="0"
                      value={g.scoreA}
                      onChange={(e) => updateCell(idx, "scoreA", e.target.value)}
                      className="min-w-0 flex-1 h-10 rounded-xl border border-border bg-background px-2 text-center text-base font-black tabular-nums outline-none focus:border-court focus:ring-2 focus:ring-court/20"
                    />
                    <button
                      type="button"
                      onClick={() => stepCell(idx, "scoreA", 1)}
                      aria-label={`Increase Game ${idx + 1} score for ${playerAName}`}
                      className="flex h-10 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-muted cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <span className="col-span-1 text-center text-muted-foreground font-black pt-4">
                  :
                </span>

                {/* Side B stepper + input */}
                <div className="col-span-5 space-y-1">
                  <label
                    htmlFor={`game-${idx + 1}-b`}
                    className="block text-[11px] font-semibold text-muted-foreground truncate text-center"
                  >
                    {playerBName}
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepCell(idx, "scoreB", -1)}
                      aria-label={`Decrease Game ${idx + 1} score for ${playerBName}`}
                      className="flex h-10 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-muted cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <input
                      ref={(el) => {
                        inputRefs.current[`${idx}-B`] = el;
                      }}
                      id={`game-${idx + 1}-b`}
                      name={`game_${idx + 1}_b`}
                      type="number"
                      min={0}
                      max={allowCustom ? 99 : maxCap}
                      inputMode="numeric"
                      placeholder="0"
                      value={g.scoreB}
                      onChange={(e) => updateCell(idx, "scoreB", e.target.value)}
                      className="min-w-0 flex-1 h-10 rounded-xl border border-border bg-background px-2 text-center text-base font-black tabular-nums outline-none focus:border-court focus:ring-2 focus:ring-court/20"
                    />
                    <button
                      type="button"
                      onClick={() => stepCell(idx, "scoreB", 1)}
                      aria-label={`Increase Game ${idx + 1} score for ${playerBName}`}
                      className="flex h-10 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface hover:bg-surface-muted cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {val.state === "invalid" && val.hint ? (
                <p className="text-[11px] font-semibold text-smash flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{val.hint}</span>
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3 pt-1">
        <div className="space-y-1">
          <label htmlFor="match-dur" className="block text-xs text-muted-foreground">
            Duration (mins, optional)
          </label>
          <input
            id="match-dur"
            name="duration_minutes"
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
            name="notes"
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
        disabled={pending || hasAnyInvalid || !matchDecided}
        className="btn-tactile-court w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold disabled:opacity-50 cursor-pointer"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>
          {pending
            ? "Submitting score..."
            : matchDecided
              ? "Submit Result for Opponent Confirmation"
              : "Enter valid game scores to continue"}
        </span>
      </button>
    </form>
  );
}
