"use client";

import { useActionState, useState, useTransition } from "react";
import { Ban, Flag, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { emitToast } from "@/components/ui/toast-provider";
import {
  blockPlayerAction,
  reportPlayerAction,
  type ActionState,
} from "@/lib/actions/identity";

const initialState: ActionState = {};

export function SafetyActions({
  targetUserId,
  displayName,
}: {
  targetUserId: string;
  displayName: string;
}) {
  const [showReport, setShowReport] = useState(false);
  const [confirmBlockOpen, setConfirmBlockOpen] = useState(false);
  const [blocking, startBlockTransition] = useTransition();
  const [state, formAction, pending] = useActionState(
    reportPlayerAction,
    initialState
  );

  function confirmBlock() {
    startBlockTransition(async () => {
      await blockPlayerAction(targetUserId);
      setConfirmBlockOpen(false);
      emitToast({
        title: `Blocked ${displayName}`,
        description: "They can no longer see your profile or challenge you.",
        tone: "info",
      });
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setConfirmBlockOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-smash hover:border-smash/40 transition-colors cursor-pointer"
        >
          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Block player</span>
        </button>

        <button
          type="button"
          onClick={() => setShowReport((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Report</span>
        </button>
      </div>

      <ConfirmDialog
        open={confirmBlockOpen}
        title={`Block ${displayName}?`}
        description="Blocking hides both profiles from each other and prevents future challenges. You can unblock them later from your Profile settings."
        confirmLabel="Block Player"
        cancelLabel="Cancel"
        tone="danger"
        pending={blocking}
        onConfirm={confirmBlock}
        onCancel={() => setConfirmBlockOpen(false)}
      />

      {showReport ? (
        <div className="rally-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold">Report {displayName}</h3>
            <button
              type="button"
              onClick={() => setShowReport(false)}
              aria-label="Close report form"
              className="text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {state.error ? (
            <p className="text-xs text-smash">{state.error}</p>
          ) : null}
          {state.success ? (
            <p className="text-xs text-court-strong font-bold">{state.success}</p>
          ) : (
            <form action={formAction} className="space-y-3">
              <input type="hidden" name="reported_user_id" value={targetUserId} />
              <select
                id="report-category"
                name="category"
                required
                defaultValue="safety_concern"
                aria-label="Report category"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="safety_concern">Offline safety concern</option>
                <option value="harassment">Harassment or abusive conduct</option>
                <option value="score_manipulation">Score / rating manipulation</option>
                <option value="no_show">Repeated no-show</option>
                <option value="fake_account">Fake or duplicate account</option>
                <option value="other">Other</option>
              </select>
              <textarea
                id="report-details"
                name="details"
                required
                minLength={10}
                rows={3}
                aria-label="Report details"
                placeholder="Describe what happened so moderators can review..."
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={pending}
                className="btn-tactile-smash rounded-xl px-3.5 py-2 text-xs font-extrabold disabled:opacity-60 cursor-pointer"
              >
                {pending ? "Submitting..." : "Submit report"}
              </button>
            </form>
          )}
        </div>
      ) : null}
    </div>
  );
}
