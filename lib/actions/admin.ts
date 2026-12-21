"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { API_BASE_URL, getValidActionToken } from "@/lib/auth/session";
import type { ActionState } from "@/lib/actions/identity";

async function readAPIError(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => null)) as {
    message?: string;
    error?: string;
  } | null;
  return data?.message || data?.error || fallback;
}

export async function submitSessionFeedbackAction(
  sessionId: string,
  payload: { rating: number; tags: string[]; comment: string }
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/feedback`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not submit feedback.") };
    }
    revalidatePath(`/sessions/${sessionId}`);
    return { success: "Anonymous feedback sent to the session host. Thank you!" };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function resolveDisputeAction(
  disputeId: string,
  decision: "confirm" | "invalidate" | "reject",
  resolutionNotes: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/admin/disputes/${encodeURIComponent(disputeId)}/resolve`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ decision, resolution_notes: resolutionNotes }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not resolve dispute.") };
    }
    revalidatePath("/admin");
    revalidatePath("/ranks");
    revalidatePath("/matches");
    return { success: `Dispute resolved (${decision}) and logged in audit trail.` };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function adjustRatingAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  const userId = String(formData.get("user_id") ?? "").trim();
  const delta = Number(formData.get("delta") ?? 0);
  const reason = String(formData.get("reason") ?? "").trim();

  if (!userId || !Number.isFinite(delta) || delta === 0 || reason.length < 5) {
    return { error: "Select a player, a non-zero rating change, and an audit reason (5+ chars)." };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/v1/admin/ratings/adjust`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ user_id: userId, delta, reason }),
    });
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not apply rating adjustment.") };
    }
    revalidatePath("/admin");
    revalidatePath("/ranks");
    revalidatePath("/profile");
    return {
      success: `Audited rating adjustment (${delta > 0 ? `+${delta}` : delta}) appended to ledger.`,
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function updateUserStatusAction(
  userId: string,
  status: "active" | "suspended",
  reason: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/admin/users/${encodeURIComponent(userId)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, reason }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not update user status.") };
    }
    revalidatePath("/admin");
    return { success: `User status updated to ${status}.` };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function rebuildLeaderboardsAction(): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(`${API_BASE_URL}/v1/admin/leaderboards/rebuild`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not rebuild Redis leaderboards.") };
    }
    const data = (await res.json()) as { synced_players?: number };
    revalidatePath("/admin");
    revalidatePath("/ranks");
    return {
      success: `Rebuilt Redis leaderboards cleanly (${data.synced_players ?? 0} players synced).`,
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

