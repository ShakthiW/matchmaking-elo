"use server";

import { z } from "zod";
import { API_BASE_URL, getValidActionToken } from "@/lib/auth/session";
import { ChatMessageSchema, type ChatMessage } from "@/lib/api/chat";

// Server actions for chat. The browser never holds the API token: it asks here
// for a 60-second, single-use socket ticket and for anything that needs auth.

type Result<T> = { ok: true; data: T } | { ok: false; error: string; status?: number };

async function api<T>(
  method: "GET" | "POST" | "PATCH",
  path: string,
  schema: z.ZodType<T>,
  body?: unknown
): Promise<Result<T>> {
  const token = await getValidActionToken();
  if (!token) return { ok: false, error: "Please sign in again.", status: 401 };
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    const raw = (await res.json().catch(() => null)) as { message?: string; error?: string } | null;
    if (!res.ok) {
      return { ok: false, error: raw?.message || raw?.error || "Something went wrong.", status: res.status };
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return { ok: false, error: "Unexpected response from the server." };
    return { ok: true, data: parsed.data };
  } catch {
    return { ok: false, error: "Can't reach Fiero right now. Check your connection." };
  }
}

/** Where browsers open the live connection. Defaults to the API itself. */
function realtimeURL() {
  const base = process.env.REALTIME_PUBLIC_URL || API_BASE_URL;
  return base.replace(/^http/, "ws").replace(/\/$/, "") + "/v1/realtime";
}

export async function getRealtimeTicketAction(): Promise<{ url: string; ticket: string } | null> {
  const res = await api("POST", "/v1/realtime/ticket", z.object({ ticket: z.string() }));
  if (!res.ok) return null;
  return { url: realtimeURL(), ticket: res.data.ticket };
}

export async function sendChatMessageAction(
  conversationId: string,
  body: string,
  clientMsgId: string
): Promise<Result<ChatMessage>> {
  const trimmed = body.trim();
  if (!trimmed) return { ok: false, error: "Type a message first." };
  if (trimmed.length > 1000) return { ok: false, error: "Messages can be up to 1000 characters." };
  const res = await api(
    "POST",
    `/v1/conversations/${encodeURIComponent(conversationId)}/messages`,
    z.object({ message: ChatMessageSchema }),
    { body: trimmed, client_msg_id: clientMsgId }
  );
  return res.ok ? { ok: true, data: res.data.message } : res;
}

export async function fetchChatMessagesAction(
  conversationId: string,
  opts: { after?: string; before?: string } = {}
): Promise<Result<{ messages: ChatMessage[]; has_more: boolean }>> {
  const qs = new URLSearchParams({ limit: "50" });
  if (opts.after) qs.set("after", opts.after);
  if (opts.before) qs.set("before", opts.before);
  return api(
    "GET",
    `/v1/conversations/${encodeURIComponent(conversationId)}/messages?${qs}`,
    z.object({ messages: z.array(ChatMessageSchema), has_more: z.boolean() })
  );
}

const ConversationStateSchema = z.object({
  conversation: z.object({
    status: z.enum(["open", "read_only"]),
    closes_at: z.string().nullable(),
    can_post: z.boolean(),
    read_only_reason: z.string().optional().default(""),
    members: z
      .array(z.object({ user_id: z.string(), last_read_at: z.string().nullable().optional() }))
      .optional()
      .default([]),
  }),
});

export async function fetchConversationStateAction(conversationId: string) {
  const res = await api("GET", `/v1/conversations/${encodeURIComponent(conversationId)}`, ConversationStateSchema);
  return res.ok ? res.data.conversation : null;
}

export async function markConversationReadAction(conversationId: string): Promise<void> {
  await api("POST", `/v1/conversations/${encodeURIComponent(conversationId)}/read`, z.unknown());
}

export async function sendTypingAction(conversationId: string): Promise<void> {
  await api("POST", `/v1/conversations/${encodeURIComponent(conversationId)}/typing`, z.unknown());
}

export async function getUnreadMessagesAction(): Promise<number> {
  const res = await api("GET", "/v1/conversations/unread", z.object({ unread: z.number() }));
  return res.ok ? res.data.unread : 0;
}

export async function reportChatMessageAction(
  messageId: string,
  category: "harassment" | "spam" | "hate" | "threat" | "other",
  details: string
): Promise<Result<{ message: string }>> {
  return api(
    "POST",
    `/v1/messages/${encodeURIComponent(messageId)}/report`,
    z.object({ message: z.string() }),
    { category, details: details.slice(0, 1000) }
  );
}

// ---- Web Push ----

const PushConfigSchema = z.object({
  enabled: z.boolean(),
  public_key: z.string(),
  devices: z.number(),
  preferences: z.object({
    push_messages: z.boolean(),
    push_activity: z.boolean(),
    quiet_start: z.number().nullable(),
    quiet_end: z.number().nullable(),
  }),
});
export type PushConfig = z.infer<typeof PushConfigSchema>;

export async function getPushConfigAction(): Promise<PushConfig | null> {
  const res = await api("GET", "/v1/push/config", PushConfigSchema);
  return res.ok ? res.data : null;
}

export async function savePushSubscriptionAction(sub: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}): Promise<Result<unknown>> {
  return api("POST", "/v1/push/subscribe", z.unknown(), sub);
}

export async function removePushSubscriptionAction(endpoint: string): Promise<void> {
  await api("POST", "/v1/push/unsubscribe", z.unknown(), { endpoint });
}

export async function updatePushPrefsAction(prefs: {
  push_messages?: boolean;
  push_activity?: boolean;
}): Promise<Result<unknown>> {
  return api("PATCH", "/v1/push/preferences", z.unknown(), prefs);
}
