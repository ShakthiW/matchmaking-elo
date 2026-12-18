import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";

const EloConfigSchema = z.object({
  initial_rating: z.number(),
  provisional_matches: z.number(),
  k_both_provisional: z.number(),
  k_one_provisional: z.number(),
  k_both_established: z.number(),
  max_pair_matches_per_day: z.number(),
  active_window_days: z.number(),
  active_min_matches: z.number(),
  algorithm_version: z.string(),
});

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

const SportFormatSchema = z.object({
  id: z.string(),
  sport_id: z.string(),
  code: z.string(),
  name: z.string(),
  team_size: z.number(),
  elo_config: EloConfigSchema,
  is_active: z.boolean(),
});

const ScoringProfileSchema = z.object({
  id: z.string(),
  sport_id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string(),
  rules: ScoringRulesSchema,
  ranked_eligible: z.boolean(),
  is_default: z.boolean(),
  effective_from: z.string().nullable().optional(),
});

export const SportConfigResponseSchema = z.object({
  sport: z.object({
    id: z.string(),
    name: z.string(),
    is_active: z.boolean(),
  }),
  formats: z.array(SportFormatSchema),
  scoring_profiles: z.array(ScoringProfileSchema),
  cached: z.boolean(),
});

export const VenueSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  area: z.string(),
  city: z.string(),
  district: z.string(),
  address: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  court_count: z.number(),
  surface_type: z.string(),
  verified: z.boolean(),
  distance_km: z.number().optional(),
});

export const VenueListResponseSchema = z.object({
  venues: z.array(VenueSchema),
  total: z.number(),
  cached: z.boolean(),
});

export const HealthResponseSchema = z.object({
  status: z.string(),
  service: z.string(),
  version: z.string(),
  env: z.string(),
  checks: z.object({
    postgres: z.object({ ok: z.boolean(), latency_ms: z.number() }),
    redis: z.object({ ok: z.boolean(), latency_ms: z.number() }),
  }),
  timestamp: z.string(),
});

export type SportConfigResponse = z.infer<typeof SportConfigResponseSchema>;
export type Venue = z.infer<typeof VenueSchema>;
export type VenueListResponse = z.infer<typeof VenueListResponseSchema>;
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

async function fetchJSON<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit
): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    const parsed = schema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function getBadmintonConfig(): Promise<SportConfigResponse | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sports:badminton");
  return fetchJSON("/v1/sports/badminton/config", SportConfigResponseSchema);
}

export async function getColomboVenues(
  district = "Colombo"
): Promise<VenueListResponse | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("venues:colombo");
  const qs = district ? `?district=${encodeURIComponent(district)}` : "";
  return fetchJSON(`/v1/venues${qs}`, VenueListResponseSchema);
}

// Intentionally uncached: always call inside a <Suspense> boundary.
export async function getBackendHealth(): Promise<HealthResponse | null> {
  return fetchJSON("/healthz", HealthResponseSchema, { cache: "no-store" });
}

