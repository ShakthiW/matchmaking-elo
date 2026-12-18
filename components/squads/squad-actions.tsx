"use client";

import { useTransition } from "react";
import { Shield, UserMinus, UserPlus } from "lucide-react";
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

  if (isOwner) return null;

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          if (isMember) await leaveGroupAction(groupId, slug);
          else await joinGroupAction(groupId, slug);
        })
      }
      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
        isMember
          ? "border border-border bg-surface-muted text-muted-foreground hover:text-red-600"
          : "bg-court text-white hover:bg-court-strong"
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
          await updateGroupMemberRoleAction(
            groupId,
            slug,
            userId,
            isCo ? "member" : "co_organizer"
          );
        })
      }
      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium hover:bg-surface-muted disabled:opacity-50"
    >
      <Shield className="h-3 w-3 text-court" aria-hidden="true" />
      <span>{isCo ? "Demote" : "Make Co-Host"}</span>
    </button>
  );
}

