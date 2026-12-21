import "server-only";
import { z } from "zod";
import { API_BASE_URL, getAccessToken } from "@/lib/auth/session";

// Quick challenges: shared face to face by QR code or link (/c/<code>).
export const QuickChallengeSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: z.string(), // proposed | accepted | expired | cancelled | rejected
  sport_id: z.string(),
  match_type: z.enum(["ranked", "casual"]),
  proposed_at: z.string(),
  venue_name: z.string(),
  message: z.string().optional().default(""),
  expires_at: z.string(),
  challenger_name: z.string(),
  challenger_slug: z.string(),
  challenger_rating: z.number(),
  challenger_rated_matches: z.number(),
  viewer: z.enum(["guest", "challenger", "opponent", "player"]),
  viewer_rating: z.number().optional(),
  viewer_rated_matches: z.number().optional(),
  match_id: z.string().optional(),
});
export type QuickChallenge = z.infer<typeof QuickChallengeSchema>;

/**
 * Loads a quick challenge. Pass `asViewer: false` where no player is involved
 * (link-preview images), so the request never touches cookies.
 */
export async function getQuickChallenge(
  code: string,
  { asViewer = true }: { asViewer?: boolean } = {}
): Promise<QuickChallenge | null> {
  if (!/^[a-z0-9]{6,32}$/i.test(code)) return null;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (asViewer) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  // Network and server errors throw, so the error page offers "Try again"
  // instead of calling a live link missing.
  const res = await fetch(`${API_BASE_URL}/v1/quick-challenges/${encodeURIComponent(code.toLowerCase())}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(3500),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Quick challenge lookup failed (${res.status})`);
  const parsed = z.object({ challenge: QuickChallengeSchema }).safeParse(await res.json());
  return parsed.success ? parsed.data.challenge : null;
}
