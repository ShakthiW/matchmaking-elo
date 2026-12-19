import "server-only";
import { z } from "zod";
import { API_BASE_URL, getAccessToken } from "@/lib/auth/session";

export const PartnerSummarySchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  slug: z.string(),
  current_rating: z.number(),
});

export const LeaderboardEntrySchema = z.object({
  rank: z.number(),
  pair_id: z.string().optional(),
  user_id: z.string(),
  display_name: z.string(),
  slug: z.string(),
  player_rating: z.number().optional(),
  partner: PartnerSummarySchema.nullable().optional(),
  city: z.string(),
  district: z.string(),
  experience_category: z.string(),
  current_rating: z.number(),
  highest_rating: z.number(),
  confirmed_matches: z.number(),
  wins: z.number(),
  losses: z.number(),
  win_percentage: z.number(),
  current_streak: z.number(),
  recent_form: z.array(z.string()).optional().default([]),
  status: z.string(),
  is_active_90d: z.boolean(),
  distance_km: z.number().optional(),
});

export const LeaderboardResponseSchema = z.object({
  sport_id: z.string().optional().default("badminton"),
  format: z.string().optional().default("badminton_singles"),
  is_doubles_pair: z.boolean().optional().default(false),
  scope: z.string(),
  pool: z.string(),
  city: z.string(),
  district: z.string(),
  entries: z.array(LeaderboardEntrySchema),
  total: z.number(),
  my_entry: LeaderboardEntrySchema.nullable().optional(),
});

export const RatingPointSchema = z.object({
  id: z.string(),
  match_id: z.string().nullable().optional(),
  rating_before: z.number(),
  rating_after: z.number(),
  rating_delta: z.number(),
  k_factor: z.number(),
  entry_type: z.string(),
  opponent_name: z.string().optional().default(""),
  processed_at: z.string(),
});

export const MatchHistoryItemSchema = z.object({
  match_id: z.string(),
  sport_id: z.string().optional().default("badminton"),
  format_id: z.string().optional().default("badminton_singles"),
  match_type: z.string(),
  status: z.string(),
  played_at: z.string(),
  partner_name: z.string().optional().default(""),
  opponent_name: z.string(),
  opponent_slug: z.string(),
  result: z.string(),
  score_line: z.string(),
  rating_delta: z.number().nullable().optional(),
  duration_minutes: z.number().nullable().optional(),
  venue_name: z.string().optional().default(""),
});

export const PlayerHistoryResponseSchema = z.object({
  sport_id: z.string().optional().default("badminton"),
  format: z.string().optional().default("badminton_singles"),
  rating_progression: z.array(RatingPointSchema),
  recent_matches: z.array(MatchHistoryItemSchema),
  ranks: z.object({
    city: z.string(),
    city_rank: z.number().nullable(),
    national_rank: z.number().nullable(),
  }),
  activity: z.object({
    matches_last_30d: z.number(),
    avg_duration_minutes: z.number().nullable().optional(),
  }),
});

const RatingSnapSchema = z.object({
  sport_id: z.string().optional(),
  format_id: z.string().optional(),
  current_rating: z.number(),
  highest_rating: z.number(),
  confirmed_matches: z.number(),
  wins: z.number(),
  losses: z.number(),
  status: z.string(),
});

export const SportSummarySchema = z.object({
  sport_id: z.string(),
  singles_rating: z.number(),
  singles_highest: z.number(),
  singles_matches: z.number(),
  singles_wins: z.number(),
  singles_losses: z.number(),
  singles_status: z.string(),
  doubles_rating: z.number(),
  doubles_matches: z.number(),
  doubles_wins: z.number(),
  doubles_losses: z.number(),
  doubles_status: z.string(),
  city_rank: z.number().nullable().optional(),
  national_rank: z.number().nullable().optional(),
  doubles_city_rank: z.number().nullable().optional(),
  doubles_national_rank: z.number().nullable().optional(),
});

export type SportSummaryItem = z.infer<typeof SportSummarySchema>;

export const HomeDashboardSchema = z.object({
  sport_id: z.string().optional().default("badminton"),
  onboarding_done: z.boolean(),
  profile: z
    .object({
      display_name: z.string(),
      city: z.string(),
      default_sport: z.string().optional().default("badminton"),
      preferred_sports: z.array(z.string()).optional().default(["badminton"]),
      reliability_score: z.number().optional().default(100),
    })
    .optional(),
  rating: RatingSnapSchema.optional(),
  doubles_rating: RatingSnapSchema.optional(),
  all_ratings: z.array(RatingSnapSchema).optional().default([]),
  sport_summaries: z.array(SportSummarySchema).optional().default([]),
  lifetime_delta: z.number().optional().default(0),
  city_rank: z.number().nullable().optional(),
  national_rank: z.number().nullable().optional(),
  doubles_city_rank: z.number().nullable().optional(),
  doubles_national_rank: z.number().nullable().optional(),
  next_match: z
    .object({
      id: z.string(),
      sport_id: z.string().optional().default("badminton"),
      format_id: z.string().optional().default("badminton_singles"),
      match_type: z.string(),
      status: z.string(),
      scheduled_at: z.string(),
      venue_snapshot: z.object({ venue_name: z.string().optional() }).optional(),
      partner_name: z.string().optional().default(""),
      opponent_name: z.string(),
      opponent_elo: z.number(),
    })
    .nullable()
    .optional(),
  rating_points: z.array(RatingPointSchema).optional().default([]),
  unread_count: z.number().optional().default(0),
});

export const SessionFeedbackSummarySchema = z.object({
  response_count: z.number(),
  average_rating: z.number(),
  tag_counts: z.record(z.string(), z.number()),
  comments: z.array(z.string()),
});

export const AdminKPIsSchema = z.object({
  kpis: z.object({
    total_users: z.number(),
    onboarded_players: z.number(),
    confirmed_ranked: z.number(),
    weekly_confirmed: z.number(),
    open_disputes: z.number(),
    open_reports: z.number(),
    active_sessions: z.number(),
    pilot_player_target: z.number(),
    pilot_match_target: z.number(),
  }),
});

export const AdminDisputeSchema = z.object({
  id: z.string(),
  match_id: z.string(),
  reason: z.string(),
  explanation: z.string(),
  status: z.string(),
  resolution_notes: z.string().optional().default(""),
  created_at: z.string(),
  resolved_at: z.string().nullable().optional(),
  raised_by_name: z.string(),
  match_type: z.string(),
  match_status: z.string(),
  player_a_name: z.string(),
  player_b_name: z.string(),
});

export const AdminUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  role: z.string(),
  status: z.string(),
  display_name: z.string(),
  city: z.string(),
  current_rating: z.number(),
  confirmed_matches: z.number(),
  created_at: z.string(),
});

export const AuditLogSchema = z.object({
  id: z.string(),
  action: z.string(),
  target_type: z.string(),
  target_id: z.string(),
  reason: z.string(),
  created_at: z.string(),
});

export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
export type PlayerHistoryResponse = z.infer<typeof PlayerHistoryResponseSchema>;
export type RatingPoint = z.infer<typeof RatingPointSchema>;
export type HomeDashboard = z.infer<typeof HomeDashboardSchema>;
export type SessionFeedbackSummary = z.infer<typeof SessionFeedbackSummarySchema>;
export type AdminDispute = z.infer<typeof AdminDisputeSchema>;
export type AdminUser = z.infer<typeof AdminUserSchema>;
export type AuditLogItem = z.infer<typeof AuditLogSchema>;

async function authFetch<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    const parsed = schema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function getLeaderboard(opts: {
  sport?: string;
  format?: string;
  scope?: string;
  pool?: string;
  city?: string;
  district?: string;
} = {}): Promise<LeaderboardResponse | null> {
  const qs = new URLSearchParams();
  if (opts.sport) qs.set("sport", opts.sport);
  if (opts.format) qs.set("format", opts.format);
  if (opts.scope) qs.set("scope", opts.scope);
  if (opts.pool) qs.set("pool", opts.pool);
  if (opts.city) qs.set("city", opts.city);
  if (opts.district) qs.set("district", opts.district);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return authFetch(`/v1/leaderboards${suffix}`, LeaderboardResponseSchema);
}

export async function getPlayerHistory(
  idOrSlug: string,
  format?: string,
  sport?: string
): Promise<PlayerHistoryResponse | null> {
  const qs = new URLSearchParams();
  if (sport) qs.set("sport", sport);
  if (format) qs.set("format", format);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return authFetch(
    `/v1/players/${encodeURIComponent(idOrSlug)}/history${suffix}`,
    PlayerHistoryResponseSchema
  );
}

export async function getHomeDashboard(sport?: string): Promise<HomeDashboard | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const suffix = sport ? `?sport=${encodeURIComponent(sport)}` : "";
  return authFetch(`/v1/home${suffix}`, HomeDashboardSchema);
}

export async function getSessionFeedbackSummary(
  sessionId: string
): Promise<SessionFeedbackSummary | null> {
  const token = await getAccessToken();
  if (!token) return null;
  return authFetch(
    `/v1/sessions/${encodeURIComponent(sessionId)}/feedback`,
    SessionFeedbackSummarySchema
  );
}

export async function getAdminConsoleData() {
  const token = await getAccessToken();
  if (!token) return null;

  const [overview, disputes, users, logs] = await Promise.all([
    authFetch("/v1/admin/overview", AdminKPIsSchema),
    authFetch("/v1/admin/disputes", z.object({ disputes: z.array(AdminDisputeSchema) })),
    authFetch("/v1/admin/users", z.object({ users: z.array(AdminUserSchema) })),
    authFetch("/v1/admin/audit-logs", z.object({ logs: z.array(AuditLogSchema) })),
  ]);

  if (!overview) return null;
  return {
    kpis: overview.kpis,
    disputes: disputes?.disputes ?? [],
    users: users?.users ?? [],
    logs: logs?.logs ?? [],
  };
}

