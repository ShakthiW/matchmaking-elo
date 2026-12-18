import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Lock, ShieldAlert, Users } from "lucide-react";
import {
  AuditedRatingAdjustmentForm,
  DisputeResolutionRow,
  RebuildRedisButton,
  UserStatusToggleButton,
} from "@/components/admin/admin-console";
import { getAdminConsoleData } from "@/lib/api/leaderboards";

export const metadata: Metadata = {
  title: "Admin Console",
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function AdminContent() {
  const data = await getAdminConsoleData();

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <Lock className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="text-lg font-bold">Restricted — Administrators Only</h1>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto">
          Sign in with an administrator account to access dispute moderation, audited Elo
          adjustments, and Colombo pilot KPIs.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Link
            href="/"
            className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
          >
            Back to Home
          </Link>
          <Link
            href="/profile"
            className="inline-block rounded-xl border border-border px-4 py-2 text-xs font-semibold"
          >
            Switch Account
          </Link>
        </div>
      </div>
    );
  }

  const { kpis, disputes, users, logs } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-amber">
            RBAC Moderation &amp; Operations
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Admin Console</h1>
        </div>
        <RebuildRedisButton />
      </div>

      {/* Colombo Pilot KPIs */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Onboarded Players</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {kpis.onboarded_players}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {kpis.pilot_player_target}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Confirmed Ranked</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-court">
            {kpis.confirmed_ranked}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {kpis.pilot_match_target}
            </span>
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            {kpis.weekly_confirmed} last 7 days
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Open Disputes</p>
          <p
            className={`mt-1 text-2xl font-extrabold tabular-nums ${
              kpis.open_disputes > 0
                ? "text-red-600 dark:text-red-400"
                : "text-court"
            }`}
          >
            {kpis.open_disputes}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Active Sessions</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {kpis.active_sessions}
          </p>
        </div>
      </section>

      {/* Disputed Matches Queue */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
          <span>Disputed Matches Queue ({disputes.length})</span>
        </h2>
        {disputes.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3">No match disputes on record.</p>
        ) : (
          <div className="space-y-3">
            {disputes.map((d) => (
              <DisputeResolutionRow key={d.id} dispute={d} />
            ))}
          </div>
        )}
      </section>

      {/* Audited Rating Adjustments */}
      <AuditedRatingAdjustmentForm users={users} />

      {/* User Directory */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Users className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Registered Users ({users.length})</span>
        </h2>
        <ul className="divide-y divide-border text-xs">
          {users.map((u) => (
            <li
              key={u.id}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-semibold truncate">{u.display_name}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {u.email}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] capitalize">
                  {u.role} · {u.status}
                </span>
                <span className="font-bold tabular-nums">{u.current_rating}</span>
                <UserStatusToggleButton user={u} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Immutable Audit Log */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <FileText className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Immutable Audit Log ({logs.length})</span>
        </h2>
        {logs.length === 0 ? (
          <p className="text-xs text-muted-foreground">No administrative actions logged yet.</p>
        ) : (
          <ul className="divide-y divide-border text-xs">
            {logs.map((l) => (
              <li key={l.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-court">{l.action}</span>{" "}
                  <span className="text-muted-foreground">
                    ({l.target_type}:
                    {l.target_id.length > 20 ? l.target_id.slice(0, 8) : l.target_id})
                  </span>
                  {l.reason ? (
                    <p className="text-muted-foreground mt-0.5">{l.reason}</p>
                  ) : null}
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {formatDate(l.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-28 rounded-2xl border border-border bg-surface animate-pulse" />
          <div className="h-56 rounded-2xl border border-border bg-surface animate-pulse" />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}

