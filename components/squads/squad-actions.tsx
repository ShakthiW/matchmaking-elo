"use client";

import { useState, useTransition } from "react";
import { Shield, UserMinus, UserPlus } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { emitToast } from "@/components/ui/toast-provider";
import {
  joinGroupAction,
  leaveGroupAction,
  updateGroupMemberRoleAction,
} from "@/lib/actions/groups";

export function SquadMembershipButton({
  groupId,
  slug,
  isMember,
  isOwner,
}: {
  groupId: string;
  slug: string;
  isMember: boolean;
  isOwner: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  if (isOwner) return null;

  function performJoin() {
    startTransition(async () => {
      await joinGroupAction(groupId, slug);
      emitToast({
        title: "Joined Squad!",
        description: "You'll get 1-tap alerts for new squad sessions.",
        tone: "success",
      });
    });
  }

  function performLeave() {
    startTransition(async () => {
      await leaveGroupAction(groupId, slug);
      setConfirmLeaveOpen(false);
      emitToast({ title: "Left squad", tone: "info" });
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (isMember) setConfirmLeaveOpen(true);
          else performJoin();
        }}
        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors disabled:opacity-60 cursor-pointer ${
          isMember
            ? "border border-white/25 bg-white/10 text-hero-fg hover:bg-smash hover:text-smash-fg hover:border-smash"
            : "btn-tactile-volt"
        }`}
      >
        {isMember ? (
          <>
            <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pending ? "Leaving..." : "Leave Squad"}</span>
          </>
        ) : (
          <>
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pending ? "Joining..." : "Join Squad"}</span>
          </>
        )}
      </button>

      <ConfirmDialog
        open={confirmLeaveOpen}
        title="Leave this Colombo squad?"
        description="You will be removed from the Squad Elo Ladder and stop receiving 1-tap squad session invites."
        confirmLabel="Leave Squad"
        cancelLabel="Stay in Squad"
        tone="danger"
        pending={pending}
        onConfirm={performLeave}
        onCancel={() => setConfirmLeaveOpen(false)}
      />
    </>
  );
}

export function CoOrganizerToggleButton({
  groupId,
  slug,
  userId,
  currentRole,
}: {
  groupId: string;
  slug: string;
  userId: string;
  currentRole: string;
}) {
  const [pending, startTransition] = useTransition();
  if (currentRole === "owner") return null;

  const isCo = currentRole === "co_organizer";
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const nextRole = isCo ? "member" : "co_organizer";
          await updateGroupMemberRoleAction(groupId, slug, userId, nextRole);
          emitToast({
            title: isCo ? "Removed Co-Host role" : "Promoted to Co-Host!",
            description: isCo
              ? "Player is now a regular squad member."
              : "Can now host squad sessions and spawn recurring weeks.",
            tone: "success",
          });
        })
      }
      className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-muted/60 px-2.5 py-1.5 text-[11px] font-bold hover:border-court/40 hover:bg-surface-muted disabled:opacity-50 cursor-pointer"
    >
      <Shield className="h-3 w-3 text-court" aria-hidden="true" />
      <span>{isCo ? "Demote" : "Make Co-Host"}</span>
    </button>
  );
}
