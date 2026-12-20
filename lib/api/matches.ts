import "server-only";
import { z } from "zod";
import { API_BASE_URL, getAccessToken } from "@/lib/auth/session";

const ScoringRulesSchema = z.object({
  best_of_games: z.number(),
  games_to_win: z.number(),
  points_per_game: z.number(),
  deuce_at: z.number(),
  max_score_cap: z.number(),
  interval_at: z.number(),
  two_point_lead_req: z.boolean(),
  allow_custom_score: z.boolean(),
});

const ScoringProfileSnapSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().optional().default(""),
  rules: ScoringRulesSchema,
});

export const MatchParticipantSchema = z.object({
  user_id: z.string(),
  side: z.string(),
  is_winner: z.boolean().nullable().optional(),
  display_name: z.string(),
  slug: z.string(),
  current_rating: z.number(),
  rating_status: z.string(),
});

export const MatchGameSchema = z.object({
  id: z.string(),
  game_number: z.number(),
  score_a: z.number(),
  score_b: z.number(),
});

export const RatingTxSchema = z.object({
  id: z.string(),
  player_id: z.string(),
  rating_before: z.number(),
  rating_after: z.number(),
  rating_delta: z.number(),
  opponent_rating_before: z.number(),
  expected_score: z.number(),
  actual_score: z.number(),
  k_factor: z.number(),
  // Older ledger rows predate the score-margin rule and count as x1.
  margin_multiplier: z.number().optional().default(1),
  algorithm_version: z.string(),
  entry_type: z.string(),
  processed_at: z.string(),
});

export const MatchDisputeSchema = z.object({
  id: z.string(),
  raised_by: z.string(),
  reason: z.string(),
  explanation: z.string(),
  evidence_notes: z.string().optional().default(""),
  status: z.string(),
  created_at: z.string(),
});

export const MatchDetailSchema = z.object({
  match: z.object({
    id: z.string(),
    session_id: z.string().nullable().optional(),
    tournament_id: z.string().nullable().optional(),
    sport_id: z.string(),
    format_id: z.string(),
    match_type: z.string(),
    scoring_profile_id: z.string(),
    mixer_mode: z.string().nullable().optional(),
    round_number: z.number().nullable().optional(),
    scoring_profile_snapshot: ScoringProfileSnapSchema.nullable().optional(),
    venue_snapshot: z
      .object({
        venue_name: z.string().optional(),
        playing_area: z.string().optional(),
        booking_note: z.string().optional(),
        session_name: z.string().optional(),
      })
      .optional(),
    scheduled_at: z.string(),
    status: z.string(),
    winner_side: z.string().nullable().optional(),
    duration_minutes: z.number().nullable().optional(),
    notes: z.string().optional().default(""),
    submitted_by: z.string().nullable().optional(),
    submitted_at: z.string().nullable().optional(),
    confirmed_by: z.string().nullable().optional(),
    confirmed_at: z.string().nullable().optional(),
    rating_processed_at: z.string().nullable().optional(),
  }),
  participants: z.array(MatchParticipantSchema),
  games: z.array(MatchGameSchema),
  rating_transactions: z.array(RatingTxSchema),
  dispute: MatchDisputeSchema.nullable().optional(),
  viewer: z.object({
    is_participant: z.boolean(),
    side: z.string(),
    can_submit_result: z.boolean(),
    can_confirm_or_dispute: z.boolean(),
    can_cancel: z.boolean(),
  }),
});

export type MatchDetail = z.infer<typeof MatchDetailSchema>;

export async function getMatchDetail(id: string): Promise<MatchDetail | null> {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/matches/${encodeURIComponent(id)}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    const parsed = MatchDetailSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

