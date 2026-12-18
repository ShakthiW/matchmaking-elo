"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from "lucide-react";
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
      if (res.success) setShowDispute(false);
    });
  }

  return (
    <div className="rounded-2xl border border-amber-500/40 bg-amber-500/5 p-5 space-y-4">
      <div>
        <h2 className="text-sm font-bold flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-accent-amber" aria-hidden="true" />
          <span>Action Required: Confirm Submitted Score</span>
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {isRanked
            ? "Review the game scores above. Confirming makes this match official and immediately updates both players' zero-sum Elo ratings."
            : "Review the game scores above. Casual matches never affect Elo ratings."}
        </p>
      </div>

      {feedback.error ? (
        <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
          {feedback.error}
        </p>
      ) : null}
      {feedback.success ? (
        <p className="rounded-xl bg-court-soft px-3 py-2 text-xs font-medium text-court-strong">
          {feedback.success}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={pending}
          onClick={handleConfirm}
          className="inline-flex items-center gap-1.5 rounded-xl bg-court px-5 py-2.5 text-sm font-semibold text-white hover:bg-court-strong transition-colors disabled:opacity-60"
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-muted-foreground hover:text-red-600 hover:border-red-500/40 transition-colors"
        >
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Dispute Score</span>
        </button>
      </div>

      {showDispute ? (
        <form
          onSubmit={handleDispute}
          className="rounded-xl border border-border bg-surface p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold">Raise a Score Dispute</h3>
            <button
              type="button"
              onClick={() => setShowDispute(false)}
              aria-label="Close dispute form"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <select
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
            required
            minLength={10}
            rows={3}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Explain the discrepancy (ratings stay frozen while moderators review)..."
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {pending ? "Submitting dispute..." : "Submit Dispute"}
          </button>
        </form>
      ) : null}
    </div>
  );
}

