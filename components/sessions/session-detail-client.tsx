"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Share2,
  Sparkles,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { emitToast } from "@/components/ui/toast-provider";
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
  const [cancelling, startCancelTransition] = useTransition();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});
  const [copiedWA, setCopiedWA] = useState(false);

  function triggerRSVP(action: "in" | "out") {
    startTransition(async () => {
      const res = await rsvpSessionAction(sessionId, action);
      setFeedback(res);
      if (res.error) {
        emitToast({ title: "RSVP update failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: res.success, tone: "success" });
      }
    });
  }

  function confirmCancelSession() {
    startCancelTransition(async () => {
      await cancelSessionAction(sessionId);
      setConfirmCancelOpen(false);
      emitToast({
        title: "Session cancelled",
        description: "Confirmed & waitlisted players have been notified.",
        tone: "info",
      });
    });
  }

  async function copyWhatsApp() {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(`${whatsappText}\n${url}`);
      setCopiedWA(true);
      emitToast({
        title: "WhatsApp poll copied!",
        description: "Paste directly into your Colombo badminton group chat.",
        tone: "success",
      });
      setTimeout(() => setCopiedWA(false), 2500);
    } catch {
      emitToast({
        title: "Could not access clipboard",
        description: "Copy the page URL manually to share.",
        tone: "error",
      });
    }
  }

  return (
    <div className="space-y-3">
      {feedback.error ? (
        <p className="rounded-xl bg-smash text-smash-fg px-3.5 py-2 text-xs font-semibold">
          {feedback.error}
        </p>
      ) : null}
      {feedback.success ? (
        <p className="rounded-xl bg-volt text-volt-fg px-3.5 py-2 text-xs font-extrabold">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-hero-fg hover:border-smash hover:bg-smash hover:text-smash-fg transition-colors disabled:opacity-60 cursor-pointer"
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
              className="btn-tactile-volt inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-hero-fg hover:bg-white/15 transition-colors cursor-pointer"
        >
          {copiedWA ? (
            <>
              <Check className="h-4 w-4 text-volt" aria-hidden="true" />
              <span>Copied for WhatsApp!</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-volt" aria-hidden="true" />
              <span>Copy WhatsApp Poll</span>
              <Copy className="h-3.5 w-3.5 text-hero-muted" aria-hidden="true" />
            </>
          )}
        </button>

        {isOrganizer && !isCancelled ? (
          <>
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              className="rounded-xl border border-white/20 px-3.5 py-2.5 text-xs font-semibold text-hero-muted hover:text-smash hover:border-smash/50 transition-colors cursor-pointer"
            >
              Cancel session
            </button>
            <ConfirmDialog
              open={confirmCancelOpen}
              title="Cancel this badminton session?"
              description="This will close RSVP spots and notify everyone currently confirmed or waitlisted. This action cannot be undone."
              confirmLabel="Yes, Cancel Session"
              cancelLabel="Keep Session"
              tone="danger"
              pending={cancelling}
              onConfirm={confirmCancelSession}
              onCancel={() => setConfirmCancelOpen(false)}
            />
          </>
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
      if (res.error) {
        emitToast({ title: "Pairing failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: "Courts paired by Elo!", description: res.success, tone: "celebrate" });
      }
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending || disabled}
        onClick={run}
        className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-50 cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {pending ? "Pairing players..." : "Generate Elo-Balanced Matchups"}
        </span>
      </button>
      {feedback.error ? (
        <p className="text-xs text-smash">{feedback.error}</p>
      ) : null}
      {feedback.success ? (
        <p className="text-xs font-semibold text-court-strong">{feedback.success}</p>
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
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(
    currentStatus,
    (_state, nextStatus: string) => nextStatus
  );
  const isPaid = optimisticStatus === "paid";

  function toggle() {
    const nextStatus = isPaid ? "unpaid" : "paid";
    startTransition(async () => {
      setOptimisticStatus(nextStatus);
      await updateSessionPaymentAction(
        sessionId,
        userId,
        nextStatus,
        nextStatus === "paid" ? "Marked by host" : ""
      );
      emitToast({
        title: nextStatus === "paid" ? "Marked Paid" : "Marked Unpaid",
        tone: "success",
      });
    });
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={toggle}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors disabled:opacity-70 cursor-pointer ${
        isPaid
          ? "bg-court-soft text-court-strong hover:bg-border/50"
          : "border border-trophy/40 bg-trophy-soft text-trophy hover:bg-court-soft hover:text-court-strong"
      }`}
    >
      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      <span>{isPaid ? "Paid" : "Mark Paid"}</span>
    </button>
  );
}
