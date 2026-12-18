"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { API_BASE_URL, getValidActionToken } from "@/lib/auth/session";
import type { ActionState } from "@/lib/actions/identity";

async function readAPIError(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => null)) as {
    message?: string;
    error?: string;
  } | null;
  return data?.message || data?.error || fallback;
}

export async function createGroupAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const playingArea = String(formData.get("playing_area") ?? "").trim();
  const isPublic = formData.get("is_public") !== "false";

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/groups`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name,
        description,
        playing_area: playingArea,
        is_public: isPublic,
      }),
    });
  } catch {
    return { error: "Could not reach Project Rally API." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Could not create Colombo squad.") };
  }

  const data = (await res.json()) as { group: { slug: string } };
  revalidatePath("/discover");
  redirect(`/squads/${data.group.slug}`);
}

export async function joinGroupAction(groupId: string, slug: string) {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  await fetch(`${API_BASE_URL}/v1/groups/${encodeURIComponent(groupId)}/join`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});

  revalidatePath(`/squads/${slug}`);
  revalidatePath("/discover");
}

export async function leaveGroupAction(groupId: string, slug: string) {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  await fetch(`${API_BASE_URL}/v1/groups/${encodeURIComponent(groupId)}/leave`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});

  revalidatePath(`/squads/${slug}`);
  revalidatePath("/discover");
}

export async function updateGroupMemberRoleAction(
  groupId: string,
  slug: string,
  userId: string,
  role: "co_organizer" | "member"
) {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  await fetch(
    `${API_BASE_URL}/v1/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    }
  ).catch(() => {});

  revalidatePath(`/squads/${slug}`);
}

export async function spawnNextSessionAction(sessionId: string): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  let res: Response;
  try {
    res = await fetch(
      `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/spawn-next`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  } catch {
    return { error: "Could not reach Project Rally API." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Could not schedule next occurrence.") };
  }

  const data = (await res.json()) as { session: { id: string } };
  revalidatePath("/discover");
  redirect(`/sessions/${data.session.id}`);
}

export async function postSessionMessageAction(
  sessionId: string,
  body: string
): Promise<ActionState> {
  const token = await getValidActionToken();
  if (!token) redirect("/login");

  const trimmed = body.trim();
  if (!trimmed) return { error: "Enter a message before sending." };

  try {
    const res = await fetch(
      `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ body: trimmed }),
      }
    );
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not send logistics note.") };
    }
    revalidatePath(`/sessions/${sessionId}`);
    return { success: "Sent" };
  } catch {
    return { error: "Backend API unreachable." };
  }
}

