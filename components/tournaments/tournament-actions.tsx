"use client";

import { useState, useTransition } from "react";
import {
  Check,
  Copy,
  Play,
  Share2,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { emitToast } from "@/components/ui/toast-provider";
import {
  cancelTournamentAction,
  registerTournamentAction,
  startTournamentAction,
  withdrawTournamentAction,
} from "@/lib/actions/tournaments";

export function TournamentHeroControls({
  tournamentId,
  slug,
  formatId,
  status,
  isFull,
  entrantCount,
  isRegistered,
  canManage,
  isOrganizer,
  whatsappText,
  partnerCandidates = [],
}: {
  tournamentId: string;
  slug: string;
  formatId: string;
  status: string;
  isFull: boolean;
  entrantCount: number;
  isRegistered: boolean;
  canManage: boolean;
  isOrganizer: boolean;
  whatsappText: string;
  partnerCandidates?: Array<{ user_id: string; display_name: string; current_rating: number }>;
}) {
  const [pending, startTransition] = useTransition();
  const [partnerId, setPartnerId] = useState(partnerCandidates[0]?.user_id ?? "");
  const [startDialogOpen, setStartDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [copiedWA, setCopiedWA] = useState(false);

  const isRegistrationOpen = status === "registration_open";
  const isDoubles = formatId === "badminton_doubles";

  function handleRegister() {
    startTransition(async () => {
      const res = await registerTournamentAction(
        tournamentId,
        slug,
        isDoubles ? partnerId : undefined
      );
      if (res.error) {
        emitToast({ title: "Registration failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: res.success, tone: "celebrate" });
      }
    });
  }

  function handleWithdraw() {
    startTransition(async () => {
      const res = await withdrawTournamentAction(tournamentId, slug);
      if (res.error) {
        emitToast({ title: "Could not withdraw", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: res.success, tone: "info" });
      }
    });
  }

  function confirmStartBracket() {
    startTransition(async () => {
      const res = await startTournamentAction(tournamentId, slug);
      setStartDialogOpen(false);
      if (res.error) {
        emitToast({ title: "Draw failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: "Bracket Drawn!", description: res.success, tone: "celebrate" });
      }
    });
  }

  function confirmCancel() {
    startTransition(async () => {
      const res = await cancelTournamentAction(tournamentId, slug);
      setCancelDialogOpen(false);
      if (res.error) {
        emitToast({ title: "Cancel failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: res.success, tone: "info" });
      }
    });
  }

  async function copyWhatsApp() {
    try {
      await navigator.clipboard.writeText(`${whatsappText}\n${window.location.href}`);
      setCopiedWA(true);
      emitToast({
        title: "Tournament invite copied!",
        description: "Paste directly into your Colombo badminton WhatsApp group.",
        tone: "success",
      });
      setTimeout(() => setCopiedWA(false), 2500);
    } catch {
      emitToast({ title: "Could not copy invite", tone: "error" });
    }
  }

  return (
    <div className="space-y-3">
      {isRegistrationOpen && !isRegistered && !isFull && isDoubles ? (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="tourn-partner" className="text-xs font-bold text-hero-fg">
            Doubles partner:
          </label>
          <select
            id="tourn-partner"
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            className="rounded-xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-hero-fg outline-none"
          >
            {partnerCandidates.length === 0 ? (
              <option value="" className="text-foreground">
                No available players found
              </option>
            ) : (
              partnerCandidates.map((p) => (
                <option key={p.user_id} value={p.user_id} className="text-foreground">
                  {p.display_name} ({p.current_rating} Elo)
                </option>
              ))
            )}
          </select>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2.5">
        {isRegistrationOpen ? (
          isRegistered ? (
            <button
              type="button"
              disabled={pending}
              onClick={handleWithdraw}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-hero-fg hover:border-smash hover:bg-smash hover:text-smash-fg transition-colors disabled:opacity-60 cursor-pointer"
            >
              <UserMinus className="h-4 w-4" aria-hidden="true" />
              <span>{pending ? "Updating..." : "Withdraw Entry"}</span>
            </button>
          ) : !isFull ? (
            <button
              type="button"
              disabled={pending || (isDoubles && !partnerId)}
              onClick={handleRegister}
              className="btn-tactile-volt inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-extrabold disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>
                {pending
                  ? "Registering..."
                  : isDoubles
                    ? "Enter Pair in Draw"
                    : "Enter Tournament"}
              </span>
            </button>
          ) : null
        ) : null}

        {canManage && isRegistrationOpen ? (
          <>
            <button
              type="button"
              disabled={pending || entrantCount < 2}
              onClick={() => setStartDialogOpen(true)}
              className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold disabled:opacity-50 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Draw Elo-Seeded Bracket &amp; Start</span>
            </button>
            <ConfirmDialog
              open={startDialogOpen}
              title="Draw bracket & lock registration?"
              description={`This will seed all ${entrantCount} registered ${isDoubles ? "pairs" : "players"} by live Elo, assign automatic Round 1 Byes to top seeds if needed, and launch all opening-round matches immediately.`}
              confirmLabel="Draw Bracket & Start"
              cancelLabel="Wait for More Entries"
              tone="primary"
              pending={pending}
              onConfirm={confirmStartBracket}
              onCancel={() => setStartDialogOpen(false)}
            />
          </>
        ) : null}

        <button
          type="button"
          onClick={copyWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-hero-fg hover:bg-white/15 transition-colors cursor-pointer"
        >
          {copiedWA ? (
            <>
              <Check className="h-4 w-4 text-volt" aria-hidden="true" />
              <span>Copied Invite!</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-volt" aria-hidden="true" />
              <span>Share Invite</span>
              <Copy className="h-3.5 w-3.5 text-hero-muted" aria-hidden="true" />
            </>
          )}
        </button>

        {isOrganizer && status !== "completed" && status !== "cancelled" ? (
          <>
            <button
              type="button"
              onClick={() => setCancelDialogOpen(true)}
              className="rounded-xl border border-white/20 px-3.5 py-2.5 text-xs font-semibold text-hero-muted hover:text-smash hover:border-smash/50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <ConfirmDialog
              open={cancelDialogOpen}
              title="Cancel this tournament?"
              description="This will close the tournament and remove it from active Colombo listings."
              confirmLabel="Yes, Cancel Tournament"
              cancelLabel="Keep Tournament"
              tone="danger"
              pending={pending}
              onConfirm={confirmCancel}
              onCancel={() => setCancelDialogOpen(false)}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
