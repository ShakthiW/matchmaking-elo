"use client";

import { useState, useTransition } from "react";
import { CalendarClock, Check, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { emitToast } from "@/components/ui/toast-provider";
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
  const [confirmDeclineOpen, setConfirmDeclineOpen] = useState(false);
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
      if (action === "reject") setConfirmDeclineOpen(false);
      if (res.error) {
        emitToast({ title: "Action failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({
          title:
            action === "accept"
              ? "Match scheduled!"
              : action === "counter"
                ? "Counter-proposal sent"
                : "Invitation declined",
          description: res.success,
          tone: action === "reject" ? "info" : "success",
        });
        if (action === "counter") setShowCounter(false);
      }
    });
  }

  function handleCancel() {
    startTransition(async () => {
      await cancelChallengeAction(challengeId);
      emitToast({ title: "Challenge cancelled", tone: "info" });
    });
  }

  return (
    <div className="space-y-2.5">
      {feedback.error ? (
        <p className="text-xs text-smash">{feedback.error}</p>
      ) : null}
      {feedback.success ? (
        <p className="text-xs font-semibold text-court-strong">{feedback.success}</p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {canRespond ? (
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => handleRespond("accept")}
              className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold disabled:opacity-60 cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-semibold hover:bg-border/50 cursor-pointer"
                >
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Suggest Time/Venue</span>
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setConfirmDeclineOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-smash hover:border-smash/40 cursor-pointer"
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
            className="rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-smash cursor-pointer"
          >
            Cancel invite
          </button>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmDeclineOpen}
        title="Decline this match invitation?"
        description="The challenger will be notified that you declined. If you just want a different court or time, use Suggest Time/Venue instead."
        confirmLabel="Decline Invite"
        cancelLabel="Keep Open"
        tone="danger"
        pending={pending}
        onConfirm={() => handleRespond("reject")}
        onCancel={() => setConfirmDeclineOpen(false)}
      />

      {showCounter ? (
        <div className="rounded-xl border border-border bg-background p-3.5 space-y-2.5">
          <p className="text-xs font-bold">Propose alternative time or court</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              id={`counter-at-${challengeId}`}
              name="proposed_at"
              type="datetime-local"
              value={proposedAt}
              onChange={(e) => setProposedAt(e.target.value)}
              aria-label="Alternative date and time"
              className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs"
            />
            <input
              id={`counter-venue-${challengeId}`}
              name="venue_name"
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              placeholder="Alternative venue (optional)"
              aria-label="Alternative venue"
              className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs"
            />
          </div>
          <input
            id={`counter-msg-${challengeId}`}
            name="message"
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
            className="btn-tactile-court rounded-lg px-3 py-1.5 text-xs font-extrabold cursor-pointer"
          >
            Send Counter-Proposal
          </button>
        </div>
      ) : null}
    </div>
  );
}
