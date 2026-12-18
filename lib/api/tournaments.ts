import "server-only";
import { z } from "zod";
import { API_BASE_URL, getAccessToken } from "@/lib/auth/session";

export const TournamentListItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  organizer_id: z.string(),
  organizer_name: z.string(),
  organizer_slug: z.string(),
  sport_id: z.string().optional().default("badminton"),
  format_id: z.string(),
  match_type: z.string(),
  scoring_profile_id: z.string(),
  bracket_type: z.string(),
  title: z.string(),
  description: z.string().optional().default(""),
  playing_area: z.string(),
  venue_name: z.string(),
  city: z.string(),
  starts_at: z.string(),
  max_entrants: z.number(),
  entry_fee_lkr: z.number(),
  prize_notes: z.string().optional().default(""),
  min_elo: z.number().nullable().optional(),
  max_elo: z.number().nullable().optional(),
  status: z.string(),
  entrant_count: z.number(),
  champion_name: z.string().optional().default(""),
  viewer_registered: z.boolean().optional().default(false),
});

export const TournamentEntrySchema = z.object({
  id: z.string(),
  player1_id: z.string(),
  player1_name: z.string(),
  player1_slug: z.string(),
  player2_id: z.string().nullable().optional(),
  player2_name: z.string().optional().default(""),
  player2_slug: z.string().optional().default(""),
  entry_name: z.string(),
  seed_rating: z.number(),
  seed_number: z.number().nullable().optional(),
  status: z.string(),
  payment_status: z.string(),
  registered_at: z.string(),
});

export const BracketNodeSchema = z.object({
  id: z.string(),
  round_number: z.number(),
  match_position: z.number(),
  round_label: z.string(),
  entry_a: TournamentEntrySchema.nullable().optional(),
  entry_b: TournamentEntrySchema.nullable().optional(),
  winner_entry_id: z.string().nullable().optional(),
  is_bye: z.boolean(),
  match_id: z.string().nullable().optional(),
  match_status: z.string().optional().default(""),
  score_line: z.string().optional().default(""),
  next_node_id: z.string().nullable().optional(),
  next_slot: z.string().nullable().optional(),
  status: z.string(),
});

export const BracketRoundSchema = z.object({
  round_number: z.number(),
  round_label: z.string(),
  nodes: z.array(BracketNodeSchema),
});

export const TournamentDetailSchema = z.object({
  tournament: z.object({
    id: z.string(),
    slug: z.string(),
    organizer_id: z.string(),
    group_id: z.string().nullable().optional(),
    sport_id: z.string().optional().default("badminton"),
    format_id: z.string(),
    match_type: z.string(),
    scoring_profile_id: z.string(),
    bracket_type: z.string(),
    title: z.string(),
    description: z.string().optional().default(""),
    playing_area: z.string(),
    venue_name: z.string(),
    city: z.string(),
    district: z.string(),
    starts_at: z.string(),
    registration_closes_at: z.string(),
    max_entrants: z.number(),
    entry_fee_lkr: z.number(),
    prize_notes: z.string().optional().default(""),
    min_elo: z.number().nullable().optional(),
    max_elo: z.number().nullable().optional(),
    status: z.string(),
    winner_entry_id: z.string().nullable().optional(),
  }),
  organizer_name: z.string(),
  organizer_slug: z.string(),
  group_name: z.string().optional().default(""),
  group_slug: z.string().optional().default(""),
  entrants: z.array(TournamentEntrySchema),
  rounds: z.array(BracketRoundSchema),
  champion: TournamentEntrySchema.nullable().optional(),
  whatsapp_share_text: z.string(),
  viewer: z.object({
    is_organizer: z.boolean(),
    can_manage: z.boolean(),
    is_registered: z.boolean(),
    my_entry_id: z.string().nullable().optional(),
  }),
});

export type TournamentListItem = z.infer<typeof TournamentListItemSchema>;
export type TournamentEntry = z.infer<typeof TournamentEntrySchema>;
export type BracketNode = z.infer<typeof BracketNodeSchema>;
export type BracketRound = z.infer<typeof BracketRoundSchema>;
export type TournamentDetail = z.infer<typeof TournamentDetailSchema>;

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

export async function getTournaments(opts: {
  sport?: string;
  status?: string;
  format?: string;
} = {}): Promise<TournamentListItem[]> {
  const qs = new URLSearchParams();
  if (opts.sport && opts.sport !== "all") qs.set("sport", opts.sport);
  if (opts.status) qs.set("status", opts.status);
  if (opts.format) qs.set("format", opts.format);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await authFetch(
    `/v1/tournaments${suffix}`,
    z.object({ tournaments: z.array(TournamentListItemSchema) })
  );
  return data?.tournaments ?? [];
}

export async function getTournamentDetail(
  idOrSlug: string
): Promise<TournamentDetail | null> {
  return authFetch(
    `/v1/tournaments/${encodeURIComponent(idOrSlug)}`,
    TournamentDetailSchema
  );
}

