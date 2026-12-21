import "server-only";
import { z } from "zod";
import { API_BASE_URL, PlayingAreaSchema, getAccessToken } from "@/lib/auth/session";

const CompatibilitySchema = z.object({
  total: z.number(),
  rating: z.number(),
  proximity: z.number(),
  availability: z.number(),
  preferences: z.number(),
});

export const DiscoverPlayerSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  slug: z.string(),
  bio: z.string().optional().default(""),
  city: z.string(),
  district: z.string(),
  playing_areas: z.array(PlayingAreaSchema).optional().default([]),
  experience_category: z.string(),
  availability: z.array(z.string()).optional().default([]),
  match_type_pref: z.string(),
  reliability_score: z.number().optional().default(100),
  current_rating: z.number(),
  confirmed_matches: z.number(),
  rating_status: z.string(),
  distance_km: z.number().optional(),
  elo_diff: z.number().optional(),
  compatibility: CompatibilitySchema.optional(),
});

export const OpenMatchSchema = z.object({
  id: z.string(),
  sport_id: z.string().optional().default("badminton"),
  format_id: z.string().optional().default("badminton_singles"),
  match_type: z.string(),
  scoring_profile_id: z.string(),
  proposed_at: z.string(),
  playing_area: z.string(),
  venue_id: z.string().nullable().optional(),
  venue_name: z.string(),
  message: z.string().optional().default(""),
  expires_at: z.string(),
  challenger_id: z.string(),
  challenger_name: z.string(),
  challenger_slug: z.string(),
  challenger_rating: z.number(),
  challenger_skill: z.string(),
  challenger_rating_status: z.string(),
  is_mine: z.boolean(),
});

export const ChallengeViewSchema = z.object({
  id: z.string(),
  mode: z.string(),
  invite_token: z.string().nullable().optional(),
  match_type: z.string(),
  scoring_profile_id: z.string(),
  challenger_id: z.string(),
  opponent_id: z.string().nullable().optional(),
  proposed_at: z.string(),
  playing_area: z.string(),
  venue_name: z.string(),
  message: z.string().optional().default(""),
  status: z.string(),
  expires_at: z.string(),
  challenger_name: z.string(),
  challenger_slug: z.string(),
  challenger_rating: z.number(),
  opponent_name: z.string(),
  opponent_slug: z.string(),
  opponent_rating: z.number(),
  can_respond: z.boolean(),
  can_cancel: z.boolean(),
});

export const MatchSummarySchema = z.object({
  id: z.string(),
  sport_id: z.string().optional().default("badminton"),
  format_id: z.string().optional().default("badminton_singles"),
  match_type: z.string(),
  scoring_profile_id: z.string(),
  mixer_mode: z.string().nullable().optional(),
  round_number: z.number().nullable().optional(),
  scheduled_at: z.string(),
  status: z.string(),
  venue_snapshot: z
    .object({
      venue_name: z.string().optional(),
      playing_area: z.string().optional(),
      booking_note: z.string().optional(),
    })
    .optional(),
  partner_name: z.string().optional().default(""),
  opponent_id: z.string(),
  opponent_name: z.string(),
  opponent_slug: z.string(),
  opponent_rating: z.number(),
});

export const SessionListItemSchema = z.object({
  id: z.string(),
  organizer_id: z.string(),
  organizer_name: z.string(),
  organizer_slug: z.string(),
  title: z.string(),
  description: z.string().optional().default(""),
  sport_id: z.string().optional().default("badminton"),
  format_id: z.string().optional().default("badminton_singles"),
  match_type: z.string(),
  scoring_profile_id: z.string(),
  playing_area: z.string(),
  venue_name: z.string(),
  city: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  max_players: z.number(),
  min_elo: z.number().nullable().optional(),
  max_elo: z.number().nullable().optional(),
  skill_level: z.string(),
  court_fee_lkr: z.number(),
  shuttle_fee_lkr: z.number(),
  status: z.string(),
  confirmed_count: z.number(),
  waitlist_count: z.number(),
  per_player_lkr: z.number(),
  viewer_rsvp_status: z.string().nullable().optional(),
});

export const AttendeeSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  slug: z.string(),
  current_rating: z.number(),
  rating_status: z.string(),
  reliability_score: z.number(),
  rsvp_status: z.string(),
  waitlist_position: z.number().nullable().optional(),
  payment_status: z.string(),
  payment_ref: z.string().optional().default(""),
  rsvp_at: z.string(),
});

export const SessionDetailSchema = z.object({
  session: z.object({
    id: z.string(),
    organizer_id: z.string(),
    group_id: z.string().nullable().optional(),
    recurrence_rule: z.string().optional().default("none"),
    title: z.string(),
    description: z.string().optional().default(""),
    sport_id: z.string().optional().default("badminton"),
    format_id: z.string().optional().default("badminton_singles"),
    match_type: z.string(),
    scoring_profile_id: z.string(),
    playing_area: z.string(),
    venue_name: z.string(),
    city: z.string(),
    district: z.string(),
    starts_at: z.string(),
    ends_at: z.string(),
    rsvp_deadline: z.string(),
    max_players: z.number(),
    min_elo: z.number().nullable().optional(),
    max_elo: z.number().nullable().optional(),
    skill_level: z.string(),
    visibility: z.string(),
    status: z.string(),
  }),
  organizer_name: z.string(),
  organizer_slug: z.string(),
  group_name: z.string().optional().default(""),
  group_slug: z.string().optional().default(""),
  confirmed: z.array(AttendeeSchema),
  waitlist: z.array(AttendeeSchema),
  cost_split: z.object({
    court_fee_lkr: z.number(),
    shuttle_fee_lkr: z.number(),
    total_fee_lkr: z.number(),
    per_player_lkr: z.number(),
    confirmed_count: z.number(),
    paid_count: z.number(),
    unpaid_count: z.number(),
    currency: z.string(),
    payment_notes: z.string().optional().default(""),
  }),
  matches: z
    .array(
      z.object({
        id: z.string(),
        status: z.string(),
        format_id: z.string().optional().default("badminton_singles"),
        match_type: z.string(),
        mixer_mode: z.string().optional().default("balanced"),
        round_number: z.number().optional().default(1),
        player_a_name: z.string(),
        player_a_elo: z.number(),
        player_b_name: z.string(),
        player_b_elo: z.number(),
        winner_side: z.string().nullable().optional(),
      })
    )
    .optional()
    .default([]),
  whatsapp_share_text: z.string(),
  viewer: z.object({
    is_organizer: z.boolean(),
    can_manage: z.boolean().optional().default(false),
    rsvp_status: z.string(),
  }),
});

export const NotificationSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  body: z.string(),
  href: z.string().optional().default(""),
  read_at: z.string().nullable().optional(),
  created_at: z.string(),
});

export type DiscoverPlayer = z.infer<typeof DiscoverPlayerSchema>;
export type OpenMatch = z.infer<typeof OpenMatchSchema>;
export type ChallengeView = z.infer<typeof ChallengeViewSchema>;
export type MatchSummary = z.infer<typeof MatchSummarySchema>;
export type SessionListItem = z.infer<typeof SessionListItemSchema>;
export type SessionDetail = z.infer<typeof SessionDetailSchema>;
export type NotificationItem = z.infer<typeof NotificationSchema>;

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

export async function discoverPlayers(filters: {
  sport?: string;
  q?: string;
  area?: string;
  experience?: string;
  match_type?: string;
  min_elo?: string;
  max_elo?: string;
} = {}): Promise<DiscoverPlayer[]> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v && v.trim()) qs.set(k, v.trim());
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await authFetch(
    `/v1/discover/players${suffix}`,
    z.object({ players: z.array(DiscoverPlayerSchema) })
  );
  return data?.players ?? [];
}

export async function getOpenMatches(sport?: string): Promise<OpenMatch[]> {
  const suffix =
    sport && sport !== "all" ? `?sport=${encodeURIComponent(sport)}` : "";
  const data = await authFetch(
    `/v1/discover/open-matches${suffix}`,
    z.object({ open_matches: z.array(OpenMatchSchema) })
  );
  return data?.open_matches ?? [];
}

export async function getMyChallengesAndMatches(sport?: string): Promise<{
  incoming: ChallengeView[];
  outgoing: ChallengeView[];
  matches: MatchSummary[];
} | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const suffix =
    sport && sport !== "all" ? `?sport=${encodeURIComponent(sport)}` : "";
  return authFetch(
    `/v1/challenges${suffix}`,
    z.object({
      incoming: z.array(ChallengeViewSchema),
      outgoing: z.array(ChallengeViewSchema),
      matches: z.array(MatchSummarySchema),
    })
  );
}

export async function getSessions(opts: {
  sport?: string;
  area?: string;
  match_type?: string;
  mine?: boolean;
} = {}): Promise<SessionListItem[]> {
  const qs = new URLSearchParams();
  if (opts.sport && opts.sport !== "all") qs.set("sport", opts.sport);
  if (opts.area) qs.set("area", opts.area);
  if (opts.match_type) qs.set("match_type", opts.match_type);
  if (opts.mine) qs.set("mine", "true");
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await authFetch(
    `/v1/sessions${suffix}`,
    z.object({ sessions: z.array(SessionListItemSchema) })
  );
  return data?.sessions ?? [];
}

export async function getSessionDetail(id: string): Promise<SessionDetail | null> {
  return authFetch(`/v1/sessions/${encodeURIComponent(id)}`, SessionDetailSchema);
}

export async function getNotifications(): Promise<{
  notifications: NotificationItem[];
  unread_count: number;
} | null> {
  const token = await getAccessToken();
  if (!token) return null;
  return authFetch(
    "/v1/notifications",
    z.object({
      notifications: z.array(NotificationSchema),
      unread_count: z.number(),
    })
  );
}

