import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

export const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";
export const ACCESS_COOKIE = "rally_access_token";
export const REFRESH_COOKIE = "rally_refresh_token";

/**
 * Headers for the API's sign-in, sign-up and token-refresh calls. Every call
 * comes from this server, so the API would otherwise rate-limit all players as
 * one client. With the shared secret it counts each browser IP separately.
 */
export async function authRequestHeaders(): Promise<Record<string, string>> {
  const out: Record<string, string> = { "Content-Type": "application/json" };
  const secret = process.env.INTERNAL_PROXY_SECRET;
  if (!secret) return out;
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim();
  if (ip) {
    out["X-Fiero-Proxy-Secret"] = secret;
    out["X-Fiero-Client-IP"] = ip;
  }
  return out;
}

export const ACTIVE_SPORT_COOKIE = "fiero_active_sport";
export const SIGNUP_SPORTS_COOKIE = "fiero_signup_sports";

export const PlayingAreaSchema = z.object({
  code: z.string(),
  name: z.string(),
  city: z.string(),
  district: z.string(),
  latitude: z.number(),
  longitude: z.number(),
});

export const PrivacySchema = z.object({
  profile_visibility: z.enum(["public", "players_only", "private"]),
  show_casual_history: z.boolean(),
});

export const PlayerProfileSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  slug: z.string(),
  avatar_url: z.string().optional().default(""),
  bio: z.string().optional().default(""),
  city: z.string(),
  district: z.string(),
  playing_areas: z.array(PlayingAreaSchema).optional().default([]),
  experience_category: z.string(),
  availability: z.array(z.string()).optional().default([]),
  preferred_sports: z.array(z.string()).optional().default(["badminton"]),
  default_sport: z.string().optional().default("badminton"),
  match_type_pref: z.string(),
  privacy: PrivacySchema.optional(),
  reliability_score: z.number().optional().default(100),
  onboarding_done: z.boolean().optional(),
});

export const SinglesRatingSchema = z.object({
  sport_id: z.string().optional(),
  format_id: z.string().optional(),
  current_rating: z.number(),
  highest_rating: z.number(),
  confirmed_matches: z.number(),
  wins: z.number(),
  losses: z.number(),
  win_percentage: z.number().optional(),
  current_streak: z.number(),
  recent_form: z.array(z.string()).optional().default([]),
  status: z.string(),
});

export const MeResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string(),
    role: z.string(),
    status: z.string(),
    is_adult_verified: z.boolean(),
  }),
  profile: PlayerProfileSchema.nullable(),
  singles_rating: SinglesRatingSchema.nullable(),
  doubles_rating: SinglesRatingSchema.nullable().optional(),
  all_ratings: z.array(SinglesRatingSchema).optional().default([]),
  onboarding_done: z.boolean(),
});

export const PublicProfileResponseSchema = z.object({
  profile: PlayerProfileSchema,
  rating: SinglesRatingSchema,
  doubles_rating: SinglesRatingSchema.optional(),
  all_ratings: z.array(SinglesRatingSchema).optional().default([]),
  viewer: z.object({
    is_self: z.boolean(),
    can_challenge: z.boolean(),
  }),
});

export const BlockedListSchema = z.object({
  blocked: z.array(
    z.object({
      user_id: z.string(),
      display_name: z.string(),
      slug: z.string(),
      city: z.string(),
      blocked_at: z.string(),
    })
  ),
  total: z.number(),
});

export type PlayingArea = z.infer<typeof PlayingAreaSchema>;
export type MeResponse = z.infer<typeof MeResponseSchema>;
export type PublicProfileResponse = z.infer<typeof PublicProfileResponseSchema>;
export type BlockedListResponse = z.infer<typeof BlockedListSchema>;

export async function getActiveSportCookie(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(ACTIVE_SPORT_COOKIE)?.value;
  if (raw === "padel" || raw === "pickleball" || raw === "tennis" || raw === "badminton") {
    return raw;
  }
  return null;
}

// Resolves active sport: session cookie during active navigation, falling back to saved default_sport on fresh app open.
export async function resolveActiveSport(
  session?: MeResponse | null
): Promise<"badminton" | "padel" | "pickleball" | "tennis"> {
  const fromCookie = await getActiveSportCookie();
  if (
    fromCookie === "badminton" ||
    fromCookie === "padel" ||
    fromCookie === "pickleball" ||
    fromCookie === "tennis"
  ) {
    return fromCookie;
  }
  const s = session !== undefined ? session : await getCurrentSession();
  const def = s?.profile?.default_sport;
  if (def === "badminton" || def === "padel" || def === "pickleball" || def === "tennis") {
    return def;
  }
  const firstPref = s?.profile?.preferred_sports?.[0];
  if (
    firstPref === "badminton" ||
    firstPref === "padel" ||
    firstPref === "pickleball" ||
    firstPref === "tennis"
  ) {
    return firstPref;
  }
  return "badminton";
}

export async function getSignupSportsCookie(): Promise<string[]> {
  const store = await cookies();
  const raw = store.get(SIGNUP_SPORTS_COOKIE)?.value;
  if (!raw) return ["badminton"];
  const valid = new Set(["badminton", "padel", "pickleball", "tennis"]);
  const parts = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => valid.has(s));
  return parts.length > 0 ? Array.from(new Set(parts)) : ["badminton"];
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  const fromCookie = store.get(ACCESS_COOKIE)?.value;
  if (fromCookie) return fromCookie;

  // Pick up freshly rotated token injected by proxy.ts during the same request
  const hdrs = await headers();
  return hdrs.get("x-rally-access-token") ?? null;
}

// For Server Actions: returns an active access token, rotating the 14d refresh token if needed.
export async function getValidActionToken(): Promise<string | null> {
  const current = await getAccessToken();
  if (current) return current;

  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/v1/auth/refresh`, {
      method: "POST",
      headers: await authRequestHeaders(),
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) {
      if (res.status === 401) await clearAuthCookies();
      return null;
    }
    const data = (await res.json()) as {
      tokens?: { access_token: string; refresh_token: string };
    };
    if (data.tokens?.access_token && data.tokens?.refresh_token) {
      await setAuthCookies(data.tokens.access_token, data.tokens.refresh_token);
      return data.tokens.access_token;
    }
  } catch {
    return null;
  }
  return null;
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const store = await cookies();
  const secure = process.env.NODE_ENV === "production";

  store.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 15,
  });

  store.set(REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearAuthCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

type SessionLookup =
  | { state: "signed_in"; session: MeResponse }
  | { state: "signed_out" }
  // The API is down, slow or rate-limited: the player may well still be signed in.
  | { state: "unavailable" };

// Per-request deduplicated current session fetch; always render inside <Suspense>.
const lookupSession = cache(async (): Promise<SessionLookup> => {
  const token = await getAccessToken();
  if (!token) {
    // proxy.ts lets a request through without an access token only when the
    // refresh failed for a passing reason, so a refresh cookie means "try later".
    const store = await cookies();
    return store.get(REFRESH_COOKIE)?.value ? { state: "unavailable" } : { state: "signed_out" };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/v1/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (res.status === 401 || res.status === 403) return { state: "signed_out" };
    if (!res.ok) return { state: "unavailable" };
    const parsed = MeResponseSchema.safeParse(await res.json());
    return parsed.success ? { state: "signed_in", session: parsed.data } : { state: "unavailable" };
  } catch {
    return { state: "unavailable" };
  }
});

export async function getCurrentSession(): Promise<MeResponse | null> {
  const r = await lookupSession();
  return r.state === "signed_in" ? r.session : null;
}

// Defense-in-depth auth guard for Server Components: verifies active session with /v1/me.
// Only a definite "not signed in" sends the player to sign in again (which clears
// their cookies). A temporary API problem shows the error page with "Try again".
export async function requireSession(): Promise<MeResponse> {
  const r = await lookupSession();
  if (r.state === "signed_out") redirect("/login?expired=1");
  if (r.state === "unavailable") throw new Error("Session check unavailable");
  return r.session;
}

export async function getBlockedPlayers(): Promise<BlockedListResponse | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/v1/me/blocks`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const raw: unknown = await res.json();
    const parsed = BlockedListSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export type PublicProfileResult =
  | { state: "available"; data: PublicProfileResponse }
  | { state: "blocked"; message: string }
  | { state: "private"; message: string }
  | { state: "players_only"; message: string }
  | { state: "not_found"; message: string };

export async function getPublicPlayerProfile(
  idOrSlug: string
): Promise<PublicProfileResult> {
  const token = await getAccessToken();
  if (!token) {
    return { state: "players_only", message: "Sign in to view player profiles." };
  }
  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/players/${encodeURIComponent(idOrSlug)}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(3500),
      }
    );

    const raw = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
    };

    if (res.status === 403) {
      if (raw.error === "player_blocked") {
        return { state: "blocked", message: raw.message ?? "Profile unavailable." };
      }
      if (raw.error === "players_only") {
        return {
          state: "players_only",
          message: raw.message ?? "Sign in to view this player's profile.",
        };
      }
      return {
        state: "private",
        message: raw.message ?? "This player has set their profile to private.",
      };
    }

    if (!res.ok) {
      return { state: "not_found", message: raw.message ?? "Player not found." };
    }

    const parsed = PublicProfileResponseSchema.safeParse(raw);
    if (!parsed.success) {
      return { state: "not_found", message: "Player profile could not be loaded." };
    }
    return { state: "available", data: parsed.data };
  } catch {
    return { state: "not_found", message: "Couldn't connect. Check your internet and try again." };
  }
}

export async function getPlayingAreas(): Promise<PlayingArea[]> {
  const token = await getAccessToken();
  if (!token) return [];
  try {
    const res = await fetch(`${API_BASE_URL}/v1/playing-areas`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return [];
    const raw: unknown = await res.json();
    const parsed = z.object({ areas: z.array(PlayingAreaSchema) }).safeParse(raw);
    return parsed.success ? parsed.data.areas : [];
  } catch {
    return [];
  }
}

