"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import {
  confirmMatchResultAction,
  disputeMatchResultAction,
} from "@/lib/actions/matches";

export function ConfirmDisputePanel({
  matchId,
  isRanked,
}: {
  matchId: string;
  isRanked: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [showDispute, setShowDispute] = useState(false);
  const [reason, setReason] = useState("incorrect_score");
  const [explanation, setExplanation] = useState("");
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  function handleConfirm() {
    startTransition(async () => {
      const res = await confirmMatchResultAction(matchId);
      setFeedback(res);
      if (res.error) {
        emitToast({ title: "Could not confirm score", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({
          title: isRanked ? "Elo Settled & Leaderboard Updated!" : "Casual match confirmed!",
          description: res.success,
          tone: isRanked ? "celebrate" : "success",
        });
      }
    });
  }

  function handleDispute(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await disputeMatchResultAction(matchId, {
        reason,
        explanation,
      });
      setFeedback(res);
      if (res.error) {
        emitToast({ title: "Dispute failed", description: res.error, tone: "error" });
      } else if (res.success) {
        setShowDispute(false);
        emitToast({
          title: "Dispute submitted — ratings frozen",
          description: "A moderator will review this match shortly.",
          tone: "info",
        });
      }
    });
  }

  return (
    <div className="rounded-2xl border border-trophy/45 bg-trophy-soft/50 p-5 space-y-4">
      <div>
        <h2 className="text-sm font-extrabold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-trophy" aria-hidden="true" />
          <span>Action Required: Confirm Submitted Score</span>
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {isRanked
            ? "Review the game scores above. Confirming makes this match official and immediately updates both players' zero-sum Elo ratings."
            : "Review the game scores above. Casual matches never affect Elo ratings."}
        </p>
      </div>

      {feedback.error ? (
        <p className="rounded-xl bg-smash-soft px-3 py-2 text-xs text-smash font-semibold">
          {feedback.error}
        </p>
      ) : null}
      {feedback.success ? (
        <p className="rounded-xl bg-court-soft px-3 py-2 text-xs font-bold text-court-strong">
          {feedback.success}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={pending}
          onClick={handleConfirm}
          className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {pending
              ? "Processing..."
              : isRanked
                ? "Confirm & Settle Elo"
                : "Confirm Casual Result"}
          </span>
        </button>

        <button
          type="button"
          disabled={pending}
          onClick={() => setShowDispute((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-bold text-muted-foreground hover:text-smash hover:border-smash/40 transition-colors cursor-pointer"
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Dispute Score</span>
        </button>
      </div>

      {showDispute ? (
        <form
          onSubmit={handleDispute}
          className="rally-card rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold">Raise a Score Dispute</h3>
            <button
              type="button"
              onClick={() => setShowDispute(false)}
              aria-label="Close dispute form"
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <select
            id="dispute-reason"
            name="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-label="Dispute reason"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
          >
            <option value="incorrect_score">Incorrect game scores entered</option>
            <option value="wrong_winner">Winner recorded incorrectly</option>
            <option value="match_not_played">Match was not completed / not played</option>
            <option value="retirement">Player retired / injury walkover</option>
            <option value="other">Other</option>
          </select>
          <textarea
            id="dispute-explanation"
            name="explanation"
            required
            minLength={10}
            rows={3}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            aria-label="Dispute explanation"
            placeholder="Explain the discrepancy (ratings stay frozen while moderators review)..."
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={pending}
            className="btn-tactile-smash rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-60 cursor-pointer"
          >
            {pending ? "Submitting dispute..." : "Submit Dispute"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
