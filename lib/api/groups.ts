import "server-only";
import { z } from "zod";
import { API_BASE_URL, getAccessToken } from "@/lib/auth/session";

export const GroupListItemSchema = z.object({
  id: z.string(),
  owner_id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().optional().default(""),
  playing_area: z.string(),
  city: z.string(),
  is_public: z.boolean(),
  owner_name: z.string(),
  member_count: z.number(),
  viewer_role: z.string().nullable().optional(),
});

export const GroupMemberSchema = z.object({
  user_id: z.string(),
  role: z.string(),
  display_name: z.string(),
  slug: z.string(),
  current_rating: z.number(),
  confirmed_matches: z.number(),
  wins: z.number(),
  losses: z.number(),
  reliability_score: z.number(),
});

export const GroupDetailSchema = z.object({
  group: z.object({
    id: z.string(),
    owner_id: z.string(),
    name: z.string(),
    slug: z.string(),
    description: z.string().optional().default(""),
    playing_area: z.string(),
    city: z.string(),
    is_public: z.boolean(),
  }),
  members: z.array(GroupMemberSchema),
  upcoming_sessions: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      venue_name: z.string(),
      starts_at: z.string(),
      max_players: z.number(),
      recurrence_rule: z.string(),
      status: z.string(),
      confirmed_count: z.number(),
    })
  ),
  viewer: z.object({
    role: z.string(),
    is_member: z.boolean(),
    can_host: z.boolean(),
    is_owner: z.boolean(),
  }),
});

export const SessionMessageSchema = z.object({
  id: z.string(),
  sender_id: z.string(),
  sender_name: z.string(),
  sender_slug: z.string(),
  body: z.string(),
  created_at: z.string(),
});

export type GroupListItem = z.infer<typeof GroupListItemSchema>;
export type GroupDetail = z.infer<typeof GroupDetailSchema>;
export type SessionMessage = z.infer<typeof SessionMessageSchema>;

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

export async function getGroups(mine = false): Promise<GroupListItem[]> {
  const qs = mine ? "?mine=true" : "";
  const data = await authFetch(
    `/v1/groups${qs}`,
    z.object({ groups: z.array(GroupListItemSchema) })
  );
  return data?.groups ?? [];
}

export async function getGroupDetail(idOrSlug: string): Promise<GroupDetail | null> {
  return authFetch(`/v1/groups/${encodeURIComponent(idOrSlug)}`, GroupDetailSchema);
}

export async function getSessionMessages(
  sessionId: string
): Promise<SessionMessage[] | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const data = await authFetch(
    `/v1/sessions/${encodeURIComponent(sessionId)}/messages`,
    z.object({ messages: z.array(SessionMessageSchema) })
  );
  return data?.messages ?? null;
}

