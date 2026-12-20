import "server-only";
import { z } from "zod";
import { API_BASE_URL, getAccessToken } from "@/lib/auth/session";

// Community Phase 1: match chats and session chats (docs/community.md)

export const ChatMessageSchema = z.object({
  id: z.string(),
  conversation_id: z.string(),
  sender_id: z.string().optional().default(""),
  sender_name: z.string().optional().default(""),
  sender_slug: z.string().optional().default(""),
  kind: z.enum(["text", "system"]),
  body: z.string(),
  client_msg_id: z.string().optional(),
  created_at: z.string(),
});

const MemberSchema = z.object({
  user_id: z.string(),
  display_name: z.string(),
  slug: z.string(),
  side: z.string().optional(),
  last_read_at: z.string().nullable().optional(),
});

const MatchCardSchema = z.object({
  id: z.string(),
  sport_id: z.string(),
  format_id: z.string(),
  match_type: z.string(),
  scheduled_at: z.string(),
  status: z.string(),
  venue_name: z.string(),
});

export const ConversationSchema = z.object({
  id: z.string(),
  kind: z.enum(["match", "session", "direct", "squad", "tournament"]),
  status: z.enum(["open", "read_only"]),
  closes_at: z.string().nullable(),
  closed_at: z.string().nullable(),
  can_post: z.boolean(),
  read_only_reason: z.string().optional().default(""),
  title: z.string(),
  unread: z.number(),
  last_message: z
    .object({
      body: z.string(),
      kind: z.string(),
      sender_id: z.string().optional().default(""),
      sender_name: z.string().optional().default(""),
      created_at: z.string(),
    })
    .nullable(),
  last_activity_at: z.string(),
  match: MatchCardSchema.optional(),
  session: z.object({ id: z.string(), title: z.string() }).optional(),
  members: z.array(MemberSchema).optional().default([]),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type Conversation = z.infer<typeof ConversationSchema>;

async function authFetch<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const parsed = schema.safeParse(await res.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function getInbox() {
  return authFetch(
    "/v1/conversations",
    z.object({ conversations: z.array(ConversationSchema), unread: z.number() })
  );
}

export async function getUnreadMessageCount(): Promise<number> {
  const data = await authFetch("/v1/conversations/unread", z.object({ unread: z.number() }));
  return data?.unread ?? 0;
}

export async function getConversation(id: string) {
  const data = await authFetch(
    `/v1/conversations/${encodeURIComponent(id)}`,
    z.object({ conversation: ConversationSchema })
  );
  return data?.conversation ?? null;
}

export async function getMatchConversation(matchId: string) {
  const data = await authFetch(
    `/v1/matches/${encodeURIComponent(matchId)}/conversation`,
    z.object({ conversation: ConversationSchema })
  );
  return data?.conversation ?? null;
}

export async function getSessionConversation(sessionId: string) {
  const data = await authFetch(
    `/v1/sessions/${encodeURIComponent(sessionId)}/conversation`,
    z.object({ conversation: ConversationSchema })
  );
  return data?.conversation ?? null;
}

export async function getConversationMessages(id: string, opts: { after?: string; before?: string } = {}) {
  const qs = new URLSearchParams();
  if (opts.after) qs.set("after", opts.after);
  if (opts.before) qs.set("before", opts.before);
  qs.set("limit", "50");
  return authFetch(
    `/v1/conversations/${encodeURIComponent(id)}/messages?${qs}`,
    z.object({ messages: z.array(ChatMessageSchema), has_more: z.boolean() })
  );
}

export async function getFeatures() {
  return (
    (await authFetch("/v1/features", z.object({ friends: z.boolean(), push: z.boolean() }))) ?? {
      friends: false,
      push: false,
    }
  );
}
