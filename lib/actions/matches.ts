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

export async function submitMatchResultAction(
  matchId: string,
  payload: {
    games: Array<{ game_number: number; score_a: number; score_b: number }>;
    duration_minutes?: number | null;
    notes?: string;
  }
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/matches/${encodeURIComponent(matchId)}/result`,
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
      return { error: await readAPIError(res, "Could not submit match score.") };
    }
    revalidatePath(`/matches/${matchId}`);
    revalidatePath("/matches");
    return {
      success: "Result submitted! Your opponent has been notified to confirm.",
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function confirmMatchResultAction(
  matchId: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/matches/${encodeURIComponent(matchId)}/confirm`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not confirm match result.") };
    }
    const data = (await res.json()) as {
      rating_processed?: boolean;
      pair_limit_flagged?: boolean;
      message?: string;
    };
    revalidatePath(`/matches/${matchId}`);
    revalidatePath("/matches");
    revalidatePath("/profile");
    revalidatePath("/ranks");
    revalidatePath("/");

    if (data.pair_limit_flagged) {
      return { success: data.message ?? "Confirmed (pair daily limit flagged)." };
    }
    return {
      success: data.rating_processed
        ? "Match confirmed & ratings updated!"
        : "Casual match result confirmed!",
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function disputeMatchResultAction(
  matchId: string,
  payload: { reason: string; explanation: string; evidence_notes?: string }
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/matches/${encodeURIComponent(matchId)}/dispute`,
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
      return { error: await readAPIError(res, "Could not submit dispute.") };
    }
    revalidatePath(`/matches/${matchId}`);
    revalidatePath("/matches");
    return {
      success:
        "Match disputed. Ratings are frozen and no rating changes will occur until admin review.",
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function cancelMatchAction(matchId: string): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/matches/${encodeURIComponent(matchId)}/cancel`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not cancel match.") };
    }
    revalidatePath(`/matches/${matchId}`);
    revalidatePath("/matches");
    return { success: "Match cancelled (no rating change)." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function generateSessionMatchesAction(
  sessionId: string,
  opts: { mode?: "balanced" | "americano" | "king_of_court"; formatId?: string } = {}
): Promise<ActionState & { benchNames?: string[]; roundNumber?: number }> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/generate-matches`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: opts.mode ?? "balanced",
          format_id: opts.formatId ?? "",
        }),
      }
    );
    if (!res.ok) {
      return {
        error: await readAPIError(res, "Could not generate court matchups."),
      };
    }
    const data = (await res.json()) as {
      created_count?: number;
      round_number?: number;
      format_id?: string;
      mixer_mode?: string;
      bench?: Array<{ display_name: string }>;
    };
    revalidatePath(`/sessions/${sessionId}`);
    revalidatePath("/matches");

    const benchNames = (data.bench ?? []).map((b) => b.display_name).filter(Boolean);
    const roundLabel = data.round_number ? `Round ${data.round_number}: ` : "";
    const fmtLabel = (data.format_id ?? "").endsWith("_doubles") ? "Doubles 2v2" : "Singles 1v1";
    const benchSuffix =
      benchNames.length > 0 ? ` • Sitting out this round: ${benchNames.join(", ")}` : "";

    return {
      success: `${roundLabel}Generated ${data.created_count ?? 1} ${fmtLabel} court(s)!${benchSuffix}`,
      benchNames,
      roundNumber: data.round_number,
    };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

