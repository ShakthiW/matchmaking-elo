"use client";

import { useState, useTransition } from "react";
import { Check, CheckCircle2, Copy, Share2, Sparkles, UserMinus, UserPlus } from "lucide-react";
import {
  cancelSessionAction,
  rsvpSessionAction,
  updateSessionPaymentAction,
} from "@/lib/actions/matchmaking";
import { generateSessionMatchesAction } from "@/lib/actions/matches";

export function SessionRSVPControls({
  sessionId,
  viewerStatus,
  isFull,
  isCancelled,
  isOrganizer,
  whatsappText,
}: {
  sessionId: string;
  viewerStatus: string;
  isFull: boolean;
  isCancelled: boolean;
  isOrganizer: boolean;
  whatsappText: string;
}) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});
  const [copiedWA, setCopiedWA] = useState(false);

  function triggerRSVP(action: "in" | "out") {
    startTransition(async () => {
      const res = await rsvpSessionAction(sessionId, action);
      setFeedback(res);
    });
  }

  async function copyWhatsApp() {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(`${whatsappText}\n${url}`);
      setCopiedWA(true);
      setTimeout(() => setCopiedWA(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-3">
      {feedback.error ? (
        <p className="rounded-xl bg-red-500/10 px-3.5 py-2 text-xs text-red-700 dark:text-red-300">
          {feedback.error}
        </p>
      ) : null}
      {feedback.success ? (
        <p className="rounded-xl bg-court-soft px-3.5 py-2 text-xs font-medium text-court-strong">
          {feedback.success}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2.5">
        {!isCancelled ? (
          viewerStatus === "confirmed" || viewerStatus === "waitlisted" ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => triggerRSVP("out")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs font-semibold hover:border-red-500/40 hover:text-red-600 transition-colors disabled:opacity-60"
            >
              <UserMinus className="h-4 w-4" aria-hidden="true" />
              <span>
                {pending
                  ? "Updating..."
                  : viewerStatus === "confirmed"
                    ? "Drop Out (Auto-promotes waitlist)"
                    : "Leave Waitlist"}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => triggerRSVP("in")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-court px-5 py-2.5 text-sm font-semibold text-white hover:bg-court-strong transition-colors disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>
                {pending
                  ? "Updating..."
                  : isFull
                    ? "Join FIFO Waitlist"
                    : "I'm In!"}
              </span>
            </button>
          )
        ) : null}

        <button
          type="button"
          onClick={copyWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold hover:bg-surface-muted transition-colors"
        >
          {copiedWA ? (
            <>
              <Check className="h-4 w-4 text-court" aria-hidden="true" />
              <span>Copied for WhatsApp!</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-court" aria-hidden="true" />
              <span>Copy WhatsApp Poll</span>
              <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            </>
          )}
        </button>

        {isOrganizer && !isCancelled ? (
          <form action={cancelSessionAction.bind(null, sessionId)}>
            <button
              type="submit"
              className="rounded-xl border border-border px-3.5 py-2.5 text-xs font-medium text-muted-foreground hover:text-red-600"
            >
              Cancel session
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

export function GenerateMatchesButton({
  sessionId,
  disabled,
}: {
  sessionId: string;
  disabled: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  function run() {
    startTransition(async () => {
      const res = await generateSessionMatchesAction(sessionId);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending || disabled}
        onClick={run}
        className="inline-flex items-center gap-1.5 rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white hover:bg-court-strong transition-colors disabled:opacity-50"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {pending ? "Pairing players..." : "Generate Elo-Balanced Matchups"}
        </span>
      </button>
      {feedback.error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{feedback.error}</p>
      ) : null}
      {feedback.success ? (
        <p className="text-xs font-medium text-court">{feedback.success}</p>
      ) : null}
    </div>
  );
}

export function PaymentToggleButton({
  sessionId,
  userId,
  currentStatus,
}: {
  sessionId: string;
  userId: string;
  currentStatus: string;
}) {
  const [pending, startTransition] = useTransition();
  const isPaid = currentStatus === "paid";

  function toggle() {
    startTransition(async () => {
      await updateSessionPaymentAction(
        sessionId,
        userId,
        isPaid ? "unpaid" : "paid",
        isPaid ? "" : "Marked by host"
      );
    });
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={toggle}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-60 ${
        isPaid
          ? "bg-court-soft text-court-strong hover:bg-border/50"
          : "border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-court-soft hover:text-court-strong"
      }`}
    >
      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      <span>{pending ? "..." : isPaid ? "Paid" : "Mark Paid"}</span>
    </button>
  );
}

