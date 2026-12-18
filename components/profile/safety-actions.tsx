"use client";

import { useActionState, useState } from "react";
import { Ban, Flag, X } from "lucide-react";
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
  const [state, formAction, pending] = useActionState(
    reportPlayerAction,
    initialState
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <form action={blockPlayerAction.bind(null, targetUserId)}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-medium text-muted-foreground hover:text-red-600 hover:border-red-500/40 transition-colors"
          >
            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Block player</span>
          </button>
        </form>

        <button
          type="button"
          onClick={() => setShowReport((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Report</span>
        </button>
      </div>

      {showReport ? (
        <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold">Report {displayName}</h3>
            <button
              type="button"
              onClick={() => setShowReport(false)}
              aria-label="Close report form"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {state.error ? (
            <p className="text-xs text-red-600 dark:text-red-400">{state.error}</p>
          ) : null}
          {state.success ? (
            <p className="text-xs text-court font-medium">{state.success}</p>
          ) : (
            <form action={formAction} className="space-y-3">
              <input type="hidden" name="reported_user_id" value={targetUserId} />
              <select
                name="category"
                required
                defaultValue="safety_concern"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="safety_concern">Offline safety concern</option>
                <option value="harassment">Harassment or abusive conduct</option>
                <option value="score_manipulation">Score / Elo manipulation</option>
                <option value="no_show">Repeated no-show</option>
                <option value="fake_account">Fake or duplicate account</option>
                <option value="other">Other</option>
              </select>
              <textarea
                name="details"
                required
                minLength={10}
                rows={3}
                placeholder="Describe what happened so moderators can review..."
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={pending}
                className="rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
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

