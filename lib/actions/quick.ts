"use server";

import { revalidatePath } from "next/cache";
import { API_BASE_URL, getCurrentSession, getValidActionToken } from "@/lib/auth/session";
import { normalizeSportId } from "@/lib/sports";

const OFFLINE = "Couldn't connect. Check your internet and try again.";

async function apiError(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { message?: string };
    return body.message || fallback;
  } catch {
    return fallback;
  }
}

export type QuickChallengeInput = {
  sportId: string;
  rated: boolean;
  /** ISO time; empty means "now". */
  startsAt: string;
  venueName: string;
  message: string;
};

/** Creates a quick challenge and returns the code for its /c/<code> link. */
export async function createQuickChallengeAction(
  input: QuickChallengeInput
): Promise<{ code?: string; error?: string }> {
  const token = await getValidActionToken();
  if (!token) return { error: "Please sign in again." };
  const session = await getCurrentSession();
  const area = session?.profile?.playing_areas?.[0]?.code ?? "colombo";

  const startsAt = input.startsAt ? new Date(input.startsAt) : new Date();
  if (Number.isNaN(startsAt.getTime())) return { error: "Pick a valid time." };

  try {
    const res = await fetch(`${API_BASE_URL}/v1/challenges`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        mode: "quick",
        sport_id: normalizeSportId(input.sportId),
        match_type: input.rated ? "ranked" : "casual",
        proposed_at: startsAt.toISOString(),
        playing_area: area,
        venue_name: input.venueName.trim().slice(0, 120) || "At the court",
        message: input.message.trim().slice(0, 300),
      }),
    });
    if (!res.ok) return { error: await apiError(res, "Couldn't create the challenge.") };
    const data = (await res.json()) as { challenge?: { invite_token?: string } };
    const code = data.challenge?.invite_token;
    if (!code) return { error: "Couldn't create the challenge." };
    revalidatePath("/matches");
    return { code };
  } catch {
    return { error: OFFLINE };
  }
}

/** Status for the challenger's QR screen, which checks every few seconds. */
export async function quickChallengeStatusAction(
  code: string
): Promise<{ status: string; matchId?: string } | null> {
  const token = await getValidActionToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/v1/quick-challenges/${encodeURIComponent(code)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { challenge: { status: string; match_id?: string } };
    return { status: data.challenge.status, matchId: data.challenge.match_id };
  } catch {
    return null;
  }
}

/** Accepts a quick challenge: creates the match and opens its chat. */
export async function acceptQuickChallengeAction(
  challengeId: string,
  code: string
): Promise<{ matchId?: string; error?: string }> {
  const token = await getValidActionToken();
  if (!token) return { error: "Please sign in again." };
  try {
    const res = await fetch(`${API_BASE_URL}/v1/challenges/${encodeURIComponent(challengeId)}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "accept" }),
    });
    if (!res.ok) return { error: await apiError(res, "Couldn't accept the challenge.") };
    const data = (await res.json()) as { match?: { id?: string } };
    revalidatePath("/matches");
    revalidatePath(`/c/${code}`);
    return data.match?.id ? { matchId: data.match.id } : { error: "Couldn't accept the challenge." };
  } catch {
    return { error: OFFLINE };
  }
}
