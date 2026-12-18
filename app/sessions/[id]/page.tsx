import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Banknote,
  Calendar,
  Clock,
  Lock,
  MapPin,
  Repeat,
  ShieldCheck,
  Swords,
  Users,
} from "lucide-react";
import {
  GenerateMatchesButton,
  PaymentToggleButton,
  SessionRSVPControls,
} from "@/components/sessions/session-detail-client";
import {
  SessionLogisticsChat,
  SpawnNextSessionButton,
} from "@/components/sessions/session-chat";
import {
  AttendeeFeedbackForm,
  OrganizerFeedbackCard,
} from "@/components/sessions/session-feedback-panel";
import { getSessionMessages } from "@/lib/api/groups";
import { getSessionFeedbackSummary } from "@/lib/api/leaderboards";
import { getSessionDetail } from "@/lib/api/matchmaking";

export const metadata: Metadata = {
  title: "Session Poll",
};

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function SessionDetailView({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const detail = await getSessionDetail(id);

  if (!detail) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
        <h1 className="text-lg font-semibold">Session not found</h1>
        <p className="text-xs text-muted-foreground">
          This session may have been removed or the link is invalid.
        </p>
        <Link
          href="/discover?tab=sessions"
          className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
        >
          Browse Colombo Sessions
        </Link>
      </div>
    );
  }

  const { session, confirmed, waitlist, cost_split: split, viewer } = detail;
  const canManage = viewer.is_organizer || viewer.can_manage;
  const canSeeChat =
    canManage ||
    viewer.rsvp_status === "confirmed" ||
    viewer.rsvp_status === "waitlisted";

  const [feedbackSummary, chatMessages] = await Promise.all([
    viewer.is_organizer ? getSessionFeedbackSummary(session.id) : Promise.resolve(null),
    canSeeChat ? getSessionMessages(session.id) : Promise.resolve(null),
  ]);
  const fillPct = Math.min(
    100,
    Math.round((confirmed.length / Math.max(session.max_players, 1)) * 100)
  );
  const isFull = confirmed.length >= session.max_players;
  const isCancelled = session.status === "cancelled";

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                isCancelled
                  ? "bg-red-500/10 text-red-600"
                  : isFull
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "bg-court-soft text-court-strong"
              }`}
            >
              {isCancelled ? "Cancelled" : isFull ? "Full · Waitlist Open" : "Open"}
            </span>
            <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium capitalize">
              {session.match_type}
            </span>
            {session.recurrence_rule && session.recurrence_rule !== "none" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-court-soft/70 px-2.5 py-0.5 text-[11px] font-medium text-court-strong capitalize">
                <Repeat className="h-3 w-3" aria-hidden="true" />
                {session.recurrence_rule}
              </span>
            ) : null}
            {detail.group_name ? (
              <Link
                href={`/squads/${detail.group_slug || session.group_id}`}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted/70 px-2.5 py-0.5 text-[11px] font-semibold text-foreground hover:border-court/50 hover:text-court transition-colors"
              >
                <Users className="h-3 w-3 text-court" aria-hidden="true" />
                <span>{detail.group_name}</span>
              </Link>
            ) : null}
            {session.min_elo || session.max_elo ? (
              <span className="rounded-full border border-court/30 px-2.5 py-0.5 text-[11px] font-medium text-court tabular-nums">
                Elo {session.min_elo ?? "Any"} – {session.max_elo ?? "Any"}
              </span>
            ) : null}
          </div>

          <span className="text-xs text-muted-foreground">
            Hosted by{" "}
            <Link
              href={`/players/${detail.organizer_slug || session.organizer_id}`}
              className="font-semibold text-foreground hover:text-court"
            >
              {detail.organizer_name}
            </Link>
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{session.title}</h1>
          {session.description ? (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {session.description}
            </p>
          ) : null}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 text-xs text-muted-foreground">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
            <span>{formatSLTime(session.starts_at)} (SLST)</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
            <span>
              {session.venue_name} · {session.playing_area}
            </span>
          </p>
        </div>

        {/* Capacity Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold tabular-nums">
              {confirmed.length} / {session.max_players} spots confirmed
            </span>
            <span className="text-muted-foreground tabular-nums">
              {waitlist.length} waitlisted
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className={`h-full rounded-full transition-all ${
                isFull ? "bg-accent-amber" : "bg-court"
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        <SessionRSVPControls
          sessionId={session.id}
          viewerStatus={viewer.rsvp_status}
          isFull={isFull}
          isCancelled={isCancelled}
          isOrganizer={viewer.is_organizer}
          whatsappText={detail.whatsapp_share_text}
        />

        {canManage && !isCancelled && session.recurrence_rule !== "none" ? (
          <SpawnNextSessionButton
            sessionId={session.id}
            recurrenceRule={session.recurrence_rule}
          />
        ) : null}
      </section>

      {/* LKR Cost Split Breakdown */}
      {split.total_fee_lkr > 0 ? (
        <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Banknote className="h-4 w-4 text-court" aria-hidden="true" />
              <span>LKR Cost Split Tracker</span>
            </h2>
            <span className="text-sm font-bold text-court tabular-nums">
              ~LKR {split.per_player_lkr.toLocaleString()} / player
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-surface-muted/60 p-3">
              <p className="text-muted-foreground">Court Fee</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                LKR {split.court_fee_lkr.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted/60 p-3">
              <p className="text-muted-foreground">Shuttles</p>
              <p className="mt-0.5 font-semibold tabular-nums">
                LKR {split.shuttle_fee_lkr.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted/60 p-3">
              <p className="text-muted-foreground">Paid</p>
              <p className="mt-0.5 font-semibold text-court tabular-nums">
                {split.paid_count} / {split.confirmed_count}
              </p>
            </div>
            <div className="rounded-xl bg-surface-muted/60 p-3">
              <p className="text-muted-foreground">Unpaid</p>
              <p className="mt-0.5 font-semibold text-accent-amber tabular-nums">
                {split.unpaid_count}
              </p>
            </div>
          </div>

          {split.payment_notes ? (
            <p className="text-xs text-muted-foreground">
              <strong>Host note:</strong> {split.payment_notes}
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Confirmed Players & Waitlist */}
      <div className="grid gap-4 md:grid-cols-12">
        <section className="md:col-span-7 rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-court" aria-hidden="true" />
            <span>Confirmed Lineup ({confirmed.length})</span>
          </h2>

          {confirmed.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">
              No confirmed players yet. Tap &quot;I&apos;m In!&quot; to grab the first spot.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {confirmed.map((p, idx) => (
                <li
                  key={p.user_id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/players/${p.slug || p.user_id}`}
                      className="text-sm font-semibold hover:text-court truncate block"
                    >
                      {idx + 1}. {p.display_name}
                    </Link>
                    <p className="text-xs text-muted-foreground flex items-center gap-2 tabular-nums">
                      <span>{p.current_rating} Elo</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3 text-court" aria-hidden="true" />
                        {p.reliability_score}% reliable
                      </span>
                    </p>
                  </div>

                  {split.total_fee_lkr > 0 ? (
                    viewer.is_organizer ? (
                      <PaymentToggleButton
                        sessionId={session.id}
                        userId={p.user_id}
                        currentStatus={p.payment_status}
                      />
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          p.payment_status === "paid"
                            ? "bg-court-soft text-court-strong"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    )
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="md:col-span-5 rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent-amber" aria-hidden="true" />
            <span>FIFO Auto-Waitlist ({waitlist.length})</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            If a confirmed player drops out, #1 on the waitlist is promoted automatically
            and notified immediately.
          </p>
          {waitlist.length === 0 ? (
            <p className="text-xs text-muted-foreground py-3">Waitlist is empty.</p>
          ) : (
            <ul className="divide-y divide-border">
              {waitlist.map((p, idx) => (
                <li
                  key={p.user_id}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <Link
                    href={`/players/${p.slug || p.user_id}`}
                    className="font-semibold hover:text-court"
                  >
                    #{p.waitlist_position ?? idx + 1} {p.display_name}
                  </Link>
                  <span className="text-muted-foreground tabular-nums">
                    {p.current_rating} Elo
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 1-Tap Elo-Balanced Session Matchups (Project Rally Advantage over PollSmash) */}
      <section className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Swords className="h-4 w-4 text-court" aria-hidden="true" />
              <span>Elo-Balanced Court Matchups ({detail.matches.length})</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Auto-pairs confirmed attendees by closest Elo while avoiding repeat games,
              ready for instant BWF 3×15 / 3×21 score recording.
            </p>
          </div>
          {viewer.is_organizer && !isCancelled ? (
            <GenerateMatchesButton
              sessionId={session.id}
              disabled={confirmed.length < 2}
            />
          ) : null}
        </div>

        {detail.matches.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {confirmed.length < 2
              ? "Confirm at least 2 players to unlock 1-tap Elo-balanced court pairings."
              : "No matchups generated yet. Host can generate balanced singles courts in 1 tap."}
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {detail.matches.map((m) => (
              <Link
                key={m.id}
                href={`/matches/${m.id}`}
                className="rounded-xl border border-border bg-surface-muted/40 p-3.5 hover:border-court/50 transition-colors flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold truncate">
                    {m.player_a_name} ({m.player_a_elo}) vs {m.player_b_name} (
                    {m.player_b_elo})
                  </p>
                  <p className="text-muted-foreground capitalize mt-0.5">
                    {m.status.replaceAll("_", " ")} · {m.match_type}
                  </p>
                </div>
                <span className="shrink-0 font-semibold text-court">Open →</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Scoped Session Logistics Chat (confirmed/waitlisted attendees & organizers only) */}
      {canSeeChat && chatMessages !== null ? (
        <SessionLogisticsChat sessionId={session.id} messages={chatMessages} />
      ) : (
        <section className="rounded-2xl border border-dashed border-border bg-surface/60 p-5 flex items-start gap-3">
          <Lock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold">Session Logistics Thread (Participants Only)</h2>
            <p className="text-xs text-muted-foreground">
              RSVP &ldquo;I&apos;m In!&rdquo; or join the waitlist to view court numbers, shuttle plans, and host updates.
            </p>
          </div>
        </section>
      )}

      {/* Anonymous Post-Session Feedback */}
      {viewer.is_organizer && feedbackSummary ? (
        <OrganizerFeedbackCard summary={feedbackSummary} />
      ) : viewer.rsvp_status === "confirmed" ? (
        <AttendeeFeedbackForm sessionId={session.id} />
      ) : null}
    </div>
  );
}

export default function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-56 rounded-2xl border border-border bg-surface animate-pulse" />
          <div className="h-40 rounded-2xl border border-border bg-surface animate-pulse" />
        </div>
      }
    >
      <SessionDetailView paramsPromise={params} />
    </Suspense>
  );
}

