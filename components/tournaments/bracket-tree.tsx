"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Crown, ShieldAlert, Trophy } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { emitToast } from "@/components/ui/toast-provider";
import { walkoverTournamentMatchAction } from "@/lib/actions/tournaments";
import type { BracketNode, BracketRound, TournamentEntry } from "@/lib/api/tournaments";

function SlotRow({
  entry,
  isWinner,
  isBye,
}: {
  entry?: TournamentEntry | null;
  isWinner: boolean;
  isBye: boolean;
}) {
  if (!entry) {
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-muted-foreground/75 italic">
        <span>{isBye ? "BYE" : "TBD"}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
        isWinner ? "bg-court-soft/70 text-court-strong font-extrabold" : "font-semibold"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {entry.seed_number ? (
          <span
            className={`inline-flex h-5 min-w-5 px-1 items-center justify-center rounded text-[10px] font-black tabular-nums ${
              isWinner
                ? "bg-court text-court-fg"
                : "bg-surface-muted text-muted-foreground"
            }`}
          >
            {entry.seed_number}
          </span>
        ) : null}
        <span className="truncate">{entry.entry_name}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
        <span className="text-[10px] text-muted-foreground">{entry.seed_rating}</span>
        {isWinner ? (
          <Crown className="h-3.5 w-3.5 text-trophy shrink-0" aria-label="Winner" />
        ) : null}
      </div>
    </div>
  );
}

export function BracketTree({
  tournamentId,
  slug,
  rounds,
  canManage,
}: {
  tournamentId: string;
  slug: string;
  rounds: BracketRound[];
  canManage: boolean;
}) {
  const [walkoverTarget, setWalkoverTarget] = useState<{
    node: BracketNode;
    side: "A" | "B";
    winnerName: string;
  } | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmWalkover() {
    if (!walkoverTarget) return;
    startTransition(async () => {
      const res = await walkoverTournamentMatchAction(
        tournamentId,
        slug,
        walkoverTarget.node.id,
        walkoverTarget.side
      );
      setWalkoverTarget(null);
      if (res.error) {
        emitToast({ title: "Walkover failed", description: res.error, tone: "error" });
      } else if (res.success) {
        emitToast({ title: "Bracket Updated", description: res.success, tone: "celebrate" });
      }
    });
  }

  if (rounds.length === 0) {
    return (
      <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-2">
        <Trophy className="mx-auto h-7 w-7 text-trophy" aria-hidden="true" />
        <p className="text-sm font-bold">Knockout bracket not drawn yet</p>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Once at least 2 entrants register, the organizer can draw the rating-seeded
          single-elimination bracket in 1 tap.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="flex gap-5 min-w-max items-stretch">
          {rounds.map((round) => (
            <div
              key={round.round_number}
              className="w-64 sm:w-72 shrink-0 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-court-strong">
                  {round.round_label}
                </h3>
                <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                  Round {round.round_number}
                </span>
              </div>

              <div className="flex-1 flex flex-col justify-around gap-3">
                {round.nodes.map((node) => {
                  const winA =
                    Boolean(node.winner_entry_id) &&
                    node.entry_a?.id === node.winner_entry_id;
                  const winB =
                    Boolean(node.winner_entry_id) &&
                    node.entry_b?.id === node.winner_entry_id;
                  const canWalkover =
                    canManage &&
                    node.status === "ready" &&
                    node.entry_a &&
                    node.entry_b;

                  return (
                    <article
                      key={node.id}
                      className={`rounded-2xl border bg-surface overflow-hidden shadow-xs ${
                        node.status === "ready"
                          ? "border-court/45"
                          : node.status === "completed"
                            ? "border-border"
                            : "border-border/70 opacity-90"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 bg-surface-muted/70 px-3 py-1.5 border-b border-border text-[10px] font-extrabold uppercase">
                        <span className="text-muted-foreground">
                          Match {node.match_position}
                        </span>
                        <span
                          className={
                            node.status === "ready"
                              ? "text-court-strong"
                              : node.status === "completed"
                                ? "text-trophy"
                                : "text-muted-foreground"
                          }
                        >
                          {node.is_bye
                            ? "Auto Bye"
                            : node.match_status === "awaiting_confirmation"
                              ? "Confirm Score"
                              : node.status}
                        </span>
                      </div>

                      <div className="divide-y divide-border">
                        <SlotRow
                          entry={node.entry_a}
                          isWinner={winA}
                          isBye={node.is_bye && !node.entry_a}
                        />
                        <SlotRow
                          entry={node.entry_b}
                          isWinner={winB}
                          isBye={node.is_bye && !node.entry_b}
                        />
                      </div>

                      {node.score_line || node.match_id || canWalkover ? (
                        <div className="px-3 py-2 border-t border-border bg-surface-muted/35 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          {node.score_line ? (
                            <span className="font-bold text-foreground tabular-nums">
                              {node.score_line}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              {node.status === "ready" ? "Ready to play" : "—"}
                            </span>
                          )}

                          <div className="flex items-center gap-2">
                            {node.match_id ? (
                              <Link
                                href={`/matches/${node.match_id}`}
                                className="inline-flex items-center gap-1 font-extrabold text-court-strong hover:underline"
                              >
                                <span>
                                  {node.status === "completed" ? "Details" : "Score"}
                                </span>
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </Link>
                            ) : null}
                          </div>
                        </div>
                      ) : null}

                      {canWalkover && node.entry_a && node.entry_b ? (
                        <div className="px-3 py-1.5 border-t border-border/70 bg-surface flex items-center justify-between gap-1 text-[10px]">
                          <span className="inline-flex items-center gap-1 font-bold text-muted-foreground">
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                            <span>Walkover:</span>
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setWalkoverTarget({
                                  node,
                                  side: "A",
                                  winnerName: node.entry_a!.entry_name,
                                })
                              }
                              className="rounded-md border border-border px-1.5 py-0.5 font-bold hover:border-court hover:text-court-strong cursor-pointer"
                            >
                              Adv #{node.entry_a.seed_number ?? "A"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setWalkoverTarget({
                                  node,
                                  side: "B",
                                  winnerName: node.entry_b!.entry_name,
                                })
                              }
                              className="rounded-md border border-border px-1.5 py-0.5 font-bold hover:border-court hover:text-court-strong cursor-pointer"
                            >
                              Adv #{node.entry_b.seed_number ?? "B"}
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(walkoverTarget)}
        title={`Award walkover to ${walkoverTarget?.winnerName ?? "player"}?`}
        description="This advances the winner in the knockout bracket immediately and cancels the unplayed match so no rating points are awarded."
        confirmLabel="Confirm Walkover"
        cancelLabel="Cancel"
        tone="danger"
        pending={pending}
        onConfirm={confirmWalkover}
        onCancel={() => setWalkoverTarget(null)}
      />
    </div>
  );
}

