"use client";

import { useState, useTransition } from "react";
import { CalendarClock, Check, X } from "lucide-react";
import {
  cancelChallengeAction,
  respondChallengeAction,
} from "@/lib/actions/matchmaking";

export function ChallengeResponseControls({
  challengeId,
  canRespond,
  canCancel,
  mode,
}: {
  challengeId: string;
  canRespond: boolean;
  canCancel: boolean;
  mode: string;
}) {
  const [pending, startTransition] = useTransition();
  const [showCounter, setShowCounter] = useState(false);
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});
  const [proposedAt, setProposedAt] = useState("");
  const [venueName, setVenueName] = useState("");
  const [message, setMessage] = useState("");

  function handleRespond(action: "accept" | "reject" | "counter") {
    startTransition(async () => {
      const res = await respondChallengeAction(
        challengeId,
        action,
        action === "counter"
          ? { proposed_at: proposedAt, venue_name: venueName, message }
          : undefined
      );
      setFeedback(res);
      if (action === "counter" && res.success) {
        setShowCounter(false);
      }
    });
  }

  function handleCancel() {
    startTransition(async () => {
      await cancelChallengeAction(challengeId);
    });
  }

  return (
    <div className="space-y-2.5">
      {feedback.error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{feedback.error}</p>
      ) : null}
      {feedback.success ? (
        <p className="text-xs font-medium text-court">{feedback.success}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {canRespond ? (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => handleRespond("accept")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-court px-3.5 py-2 text-xs font-semibold text-white hover:bg-court-strong disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pending ? "Working..." : "Accept & Schedule"}</span>
            </button>

            {mode === "direct" ? (
              <>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setShowCounter((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-medium hover:bg-border/50"
                >
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Suggest Time/Venue</span>
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleRespond("reject")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Decline</span>
                </button>
              </>
            ) : null}
          </>
        ) : null}

        {canCancel && !canRespond ? (
          <button
            type="button"
            disabled={pending}
            onClick={handleCancel}
            className="rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-red-600"
          >
            Cancel invite
          </button>
        ) : null}
      </div>

      {showCounter ? (
        <div className="rounded-xl border border-border bg-background p-3.5 space-y-2.5">
          <p className="text-xs font-semibold">Propose alternative time or court</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="datetime-local"
              value={proposedAt}
              onChange={(e) => setProposedAt(e.target.value)}
              aria-label="Alternative date and time"
              className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              placeholder="Alternative venue (optional)"
              aria-label="Alternative venue"
              className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs"
            />
          </div>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Optional note..."
            aria-label="Counter-proposal note"
            className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => handleRespond("counter")}
            className="rounded-lg bg-court px-3 py-1.5 text-xs font-semibold text-white hover:bg-court-strong"
          >
            Send Counter-Proposal
          </button>
        </div>
      ) : null}
    </div>
  );
}

