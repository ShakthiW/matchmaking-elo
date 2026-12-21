"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  RefreshCw,
  Scale,
  ShieldAlert,
  UserCheck,
  UserX,
  XCircle,
} from "lucide-react";
import {
  adjustRatingAction,
  rebuildLeaderboardsAction,
  resolveDisputeAction,
  updateUserStatusAction,
} from "@/lib/actions/admin";
import type { ActionState } from "@/lib/actions/identity";
import type { AdminDispute, AdminUser } from "@/lib/api/leaderboards";

const initialState: ActionState = {};

export function DisputeResolutionRow({ dispute }: { dispute: AdminDispute }) {
  const [pending, startTransition] = useTransition();
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<ActionState>({});

  function decide(decision: "confirm" | "invalidate") {
    const trimmed = notes.trim() || `Admin resolved dispute: ${decision}`;
    startTransition(async () => {
      const res = await resolveDisputeAction(dispute.id, decision, trimmed);
      setFeedback(res);
    });
  }

  const isOpen = dispute.status === "open" || dispute.status === "under_review";

  return (
    <article className="rounded-2xl border border-border bg-background p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link
            href={`/matches/${dispute.match_id}`}
            className="text-sm font-bold hover:text-court"
          >
            {dispute.player_a_name} vs {dispute.player_b_name}
          </Link>
          <p className="text-muted-foreground">
            Raised by <strong className="text-foreground">{dispute.raised_by_name}</strong>{" "}
            · Reason: <span className="capitalize">{dispute.reason.replaceAll("_", " ")}</span>
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
            isOpen
              ? "bg-red-500/15 text-red-600 dark:text-red-400"
              : "bg-court-soft text-court-strong"
          }`}
        >
          {dispute.status}
        </span>
      </div>

      <p className="rounded-xl bg-surface-muted/60 p-3 text-muted-foreground">
        &ldquo;{dispute.explanation}&rdquo;
      </p>

      {feedback.error ? (
        <p className="text-red-600 dark:text-red-400">{feedback.error}</p>
      ) : null}
      {feedback.success ? (
        <p className="font-medium text-court">{feedback.success}</p>
      ) : null}

      {isOpen ? (
        <div className="space-y-2.5 pt-1">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Moderation resolution note (recorded in audit_logs)..."
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => decide("confirm")}
              className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold disabled:opacity-60 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirm Score &amp; Update Ratings</span>
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => decide("invalidate")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/20 disabled:opacity-60"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Invalidate Match (No Rating Change)</span>
            </button>
          </div>
        </div>
      ) : dispute.resolution_notes ? (
        <p className="text-muted-foreground">
          <strong>Resolution:</strong> {dispute.resolution_notes}
        </p>
      ) : null}
    </article>
  );
}

export function AuditedRatingAdjustmentForm({ users }: { users: AdminUser[] }) {
  const [state, formAction, pending] = useActionState(
    adjustRatingAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-border bg-surface p-5 space-y-4"
    >
      <div className="flex items-center gap-2">
        <Scale className="h-4 w-4 text-court" aria-hidden="true" />
        <h2 className="text-sm font-semibold">Audited Rating Adjustment / Reversal</h2>
      </div>
      <p className="text-xs text-muted-foreground">
        Appends an immutable <code className="font-mono">admin_adjustment</code> row to{" "}
        <code className="font-mono">rating_transactions</code> and logs to{" "}
        <code className="font-mono">audit_logs</code> (never silently overwrites history).
      </p>

      {state.error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl bg-court-soft px-3 py-2 text-xs font-medium text-court-strong">
          {state.success}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3 min-w-0">
        <select
          name="user_id"
          required
          aria-label="Select player for adjustment"
          className="w-full min-w-0 max-w-full truncate rounded-xl border border-border bg-background px-3 py-2 text-xs sm:col-span-2"
        >
          <option value="">Select player...</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.display_name} — {u.current_rating} rating
            </option>
          ))}
        </select>
        <input
          name="delta"
          type="number"
          required
          min={-500}
          max={500}
          placeholder="Delta (e.g. -20)"
          className="w-full min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-xs tabular-nums"
        />
      </div>

      <input
        name="reason"
        type="text"
        required
        minLength={5}
        placeholder="Audit reason (e.g., Reversing fraudulent match #...)"
        className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs"
      />

      <button
        type="submit"
        disabled={pending}
        className="btn-tactile-court rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-60 cursor-pointer"
      >
        {pending ? "Applying..." : "Append Audited Adjustment"}
      </button>
    </form>
  );
}

export function UserStatusToggleButton({ user }: { user: AdminUser }) {
  const [pending, startTransition] = useTransition();
  const isSuspended = user.status === "suspended";

  function toggle() {
    startTransition(async () => {
      await updateUserStatusAction(
        user.id,
        isSuspended ? "active" : "suspended",
        isSuspended ? "Reinstated by admin" : "Suspended during moderation review"
      );
    });
  }

  return (
    <button
      type="button"
      disabled={pending || user.role === "admin"}
      onClick={toggle}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40 ${
        isSuspended
          ? "bg-court-soft text-court-strong"
          : "border border-border text-muted-foreground hover:text-red-600"
      }`}
    >
      {isSuspended ? (
        <>
          <UserCheck className="h-3 w-3" aria-hidden="true" />
          <span>Reinstate</span>
        </>
      ) : (
        <>
          <UserX className="h-3 w-3" aria-hidden="true" />
          <span>Suspend</span>
        </>
      )}
    </button>
  );
}

export function RebuildRedisButton() {
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function run() {
    startTransition(async () => {
      const res = await rebuildLeaderboardsAction();
      setMsg(res.success ?? res.error ?? null);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={run}
        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold hover:bg-surface-muted disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 text-court ${pending ? "animate-spin" : ""}`} aria-hidden="true" />
        <span>{pending ? "Rebuilding leaderboards..." : "Rebuild leaderboards"}</span>
      </button>
      {msg ? (
        <span className="text-xs text-court font-medium inline-flex items-center gap-1">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          {msg}
        </span>
      ) : null}
    </div>
  );
}

