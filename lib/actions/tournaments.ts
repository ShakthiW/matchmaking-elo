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

export async function createTournamentAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const groupId = String(formData.get("group_id") ?? "").trim();
  const sportId = String(formData.get("sport_id") ?? "badminton").trim();
  const formatId = String(formData.get("format_id") ?? "badminton_singles").trim();
  const matchType = String(formData.get("match_type") ?? "ranked").trim();
  const scoringProfileId = String(
    formData.get("scoring_profile_id") ?? "badminton_3x15_bwf_2027"
  ).trim();
  const playingArea = String(formData.get("playing_area") ?? "").trim();
  const venueId = String(formData.get("venue_id") ?? "").trim();
  const venueName = String(formData.get("venue_name") ?? "").trim();
  const startsAt = String(formData.get("starts_at") ?? "").trim();
  const maxEntrants = Number(formData.get("max_entrants") ?? 8);
  const entryFeeLkr = Number(formData.get("entry_fee_lkr") ?? 0);
  const prizeNotes = String(formData.get("prize_notes") ?? "").trim();
  const minEloRaw = String(formData.get("min_elo") ?? "").trim();
  const maxEloRaw = String(formData.get("max_elo") ?? "").trim();

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/tournaments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title,
        description,
        group_id: groupId || null,
        sport_id: sportId,
        format_id: formatId,
        match_type: matchType,
        scoring_profile_id: scoringProfileId,
        playing_area: playingArea,
        venue_id: venueId || null,
        venue_name: venueName,
        starts_at: startsAt,
        max_entrants: Number.isFinite(maxEntrants) ? maxEntrants : 8,
        entry_fee_lkr: Number.isFinite(entryFeeLkr) ? entryFeeLkr : 0,
        prize_notes: prizeNotes,
        min_elo: minEloRaw ? Number(minEloRaw) : null,
        max_elo: maxEloRaw ? Number(maxEloRaw) : null,
      }),
    });
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Could not create tournament.") };
  }

  const data = (await res.json()) as { tournament: { id: string; slug: string } };
  revalidatePath("/discover");
  redirect(`/tournaments/${data.tournament.slug || data.tournament.id}`);
}

export async function registerTournamentAction(
  tournamentId: string,
  slugOrId: string,
  partnerId?: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/tournaments/${encodeURIComponent(tournamentId)}/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          partner_id: partnerId ? partnerId : null,
        }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not register entry.") };
    }
    revalidatePath(`/tournaments/${slugOrId}`);
    revalidatePath("/discover");
    return { success: "Registered! Your seed is locked in." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function withdrawTournamentAction(
  tournamentId: string,
  slugOrId: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/tournaments/${encodeURIComponent(tournamentId)}/withdraw`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not withdraw entry.") };
    }
    revalidatePath(`/tournaments/${slugOrId}`);
    revalidatePath("/discover");
    return { success: "Withdrawn from tournament." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function startTournamentAction(
  tournamentId: string,
  slugOrId: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/tournaments/${encodeURIComponent(tournamentId)}/start`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not draw tournament bracket.") };
    }
    const data = (await res.json()) as { bracket_size?: number; entrants?: number };
    revalidatePath(`/tournaments/${slugOrId}`);
    revalidatePath("/discover");
    revalidatePath("/matches");
    return {
      success: `Rating-seeded ${data.bracket_size ?? ""}-draw bracket is LIVE (${data.entrants ?? 0} entrants)!`,
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function walkoverTournamentMatchAction(
  tournamentId: string,
  slugOrId: string,
  nodeId: string,
  winnerSide: "A" | "B"
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/tournaments/${encodeURIComponent(tournamentId)}/matches/${encodeURIComponent(nodeId)}/walkover`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ winner_side: winnerSide }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not award walkover.") };
    }
    revalidatePath(`/tournaments/${slugOrId}`);
    revalidatePath("/matches");
    return { success: "Walkover recorded & winner advanced in the bracket!" };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function cancelTournamentAction(
  tournamentId: string,
  slugOrId: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/tournaments/${encodeURIComponent(tournamentId)}/cancel`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not cancel tournament.") };
    }
    revalidatePath(`/tournaments/${slugOrId}`);
    revalidatePath("/discover");
    return { success: "Tournament cancelled." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

