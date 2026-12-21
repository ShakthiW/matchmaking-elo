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

export async function createChallengeAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  const mode = String(formData.get("mode") ?? "direct");
  const sportId = String(formData.get("sport_id") ?? "badminton").trim();
  const opponentId = String(formData.get("opponent_id") ?? "").trim();
  const matchType = String(formData.get("match_type") ?? "ranked");
  const scoringProfileId = String(
    formData.get("scoring_profile_id") ?? "badminton_3x15_bwf_2027"
  );
  const proposedAt = String(formData.get("proposed_at") ?? "").trim();
  const playingArea = String(formData.get("playing_area") ?? "").trim();
  const venueId = String(formData.get("venue_id") ?? "").trim();
  const venueName = String(formData.get("venue_name") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!proposedAt || !playingArea) {
    return { error: "Date/time and playing area are required." };
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/challenges`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        mode,
        sport_id: sportId,
        opponent_id: mode === "direct" && opponentId ? opponentId : null,
        match_type: matchType,
        scoring_profile_id: scoringProfileId,
        proposed_at: proposedAt,
        playing_area: playingArea,
        venue_id: venueId || null,
        venue_name: venueName,
        message,
      }),
    });
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Could not send challenge.") };
  }

  revalidatePath("/matches");
  revalidatePath("/discover");
  redirect(mode === "open" ? "/discover?tab=open" : "/matches");
}

export async function respondChallengeAction(
  challengeId: string,
  action: "accept" | "reject" | "counter",
  counterData?: { proposed_at?: string; venue_name?: string; message?: string }
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) return { error: "Please sign in again." };

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/challenges/${encodeURIComponent(challengeId)}/respond`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action,
          proposed_at: counterData?.proposed_at ?? "",
          venue_name: counterData?.venue_name ?? "",
          message: counterData?.message ?? "",
        }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not respond to challenge.") };
    }
    revalidatePath("/matches");
    revalidatePath("/discover");
    revalidatePath("/");
    return {
      success:
        action === "accept"
          ? "Match scheduled!"
          : action === "counter"
            ? "New time/venue proposed."
            : "Challenge declined.",
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function cancelChallengeAction(challengeId: string) {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  await fetch(
    `${API_BASE_URL}/v1/challenges/${encodeURIComponent(challengeId)}/cancel`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }
  ).catch(() => {});

  revalidatePath("/matches");
  revalidatePath("/discover");
}

export async function createSessionAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const groupId = String(formData.get("group_id") ?? "").trim();
  const recurrenceRule = String(formData.get("recurrence_rule") ?? "none").trim();
  const sportId = String(formData.get("sport_id") ?? "badminton").trim();
  const formatId = String(formData.get("format_id") ?? "badminton_singles").trim();
  const matchType = String(formData.get("match_type") ?? "ranked");
  const scoringProfileId = String(
    formData.get("scoring_profile_id") ?? "badminton_3x15_bwf_2027"
  );
  const playingArea = String(formData.get("playing_area") ?? "").trim();
  const venueId = String(formData.get("venue_id") ?? "").trim();
  const venueName = String(formData.get("venue_name") ?? "").trim();
  const startsAt = String(formData.get("starts_at") ?? "").trim();
  const durationMinutes = Number(formData.get("duration_minutes") ?? 120);
  const maxPlayers = Number(formData.get("max_players") ?? 8);
  const minEloRaw = String(formData.get("min_elo") ?? "").trim();
  const maxEloRaw = String(formData.get("max_elo") ?? "").trim();
  const skillLevel = String(formData.get("skill_level") ?? "any");
  const visibility = String(formData.get("visibility") ?? "public");
  const courtFeeLkr = Number(formData.get("court_fee_lkr") ?? 0);
  const shuttleFeeLkr = Number(formData.get("shuttle_fee_lkr") ?? 0);
  const paymentNotes = String(formData.get("payment_notes") ?? "").trim();

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/sessions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title,
        description,
        group_id: groupId || null,
        recurrence_rule: recurrenceRule,
        sport_id: sportId,
        format_id: formatId,
        match_type: matchType,
        scoring_profile_id: scoringProfileId,
        playing_area: playingArea,
        venue_id: venueId || null,
        venue_name: venueName,
        starts_at: startsAt,
        duration_minutes: Number.isFinite(durationMinutes) ? durationMinutes : 120,
        max_players: Number.isFinite(maxPlayers) ? maxPlayers : 8,
        min_elo: minEloRaw ? Number(minEloRaw) : null,
        max_elo: maxEloRaw ? Number(maxEloRaw) : null,
        skill_level: skillLevel,
        visibility,
        court_fee_lkr: Number.isFinite(courtFeeLkr) ? courtFeeLkr : 0,
        shuttle_fee_lkr: Number.isFinite(shuttleFeeLkr) ? shuttleFeeLkr : 0,
        payment_notes: paymentNotes,
      }),
    });
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Could not create session.") };
  }

  const data = (await res.json()) as { session: { id: string } };
  revalidatePath("/discover");
  redirect(`/sessions/${data.session.id}`);
}

export async function rsvpSessionAction(
  sessionId: string,
  action: "in" | "out"
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/rsvp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not update RSVP.") };
    }
    const data = (await res.json()) as { status: string; waitlist_position?: number };
    revalidatePath(`/sessions/${sessionId}`);
    revalidatePath("/discover");
    if (data.status === "confirmed") return { success: "You're IN! Spot confirmed." };
    if (data.status === "waitlisted") {
      return {
        success: `Added to FIFO waitlist (#${data.waitlist_position ?? 1}). You'll be auto-promoted if a spot opens.`,
      };
    }
    return { success: "RSVP updated to Out." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function updateSessionPaymentAction(
  sessionId: string,
  userId: string,
  paymentStatus: "paid" | "unpaid",
  paymentRef = ""
) {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  await fetch(
    `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/payments/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        payment_status: paymentStatus,
        payment_ref: paymentRef,
      }),
    }
  ).catch(() => {});

  revalidatePath(`/sessions/${sessionId}`);
}

export async function cancelSessionAction(sessionId: string) {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  await fetch(
    `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/cancel`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }
  ).catch(() => {});

  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/discover");
}

export async function markAllNotificationsReadAction() {
  const token = await getValidActionToken();
  if (!token) return;
  await fetch(`${API_BASE_URL}/v1/notifications/read-all`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
  revalidatePath("/notifications");
}

