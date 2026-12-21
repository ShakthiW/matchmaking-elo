"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACCESS_COOKIE,
  ACTIVE_SPORT_COOKIE,
  API_BASE_URL,
  REFRESH_COOKIE,
  SIGNUP_SPORTS_COOKIE,
  clearAuthCookies,
  setAuthCookies,
  authRequestHeaders,
} from "@/lib/auth/session";

const VALID_SPORT_IDS = new Set(["badminton", "padel", "pickleball", "tennis"]);

function sanitizeSportsList(raw: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const id = item.trim().toLowerCase();
    if (VALID_SPORT_IDS.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out.length > 0 ? out : ["badminton"];
}

export type ActionState = {
  error?: string;
  success?: string;
};

async function readAPIError(res: Response, fallback: string): Promise<string> {
  const data = (await res.json().catch(() => null)) as {
    message?: string;
    error?: string;
  } | null;
  return data?.message || data?.error || fallback;
}

// Returns an active access token, transparently rotating the 14d refresh token if needed.
async function getValidAccessToken(): Promise<string | null> {
  const store = await cookies();
  const current = store.get(ACCESS_COOKIE)?.value;
  if (current) return current;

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

export async function registerAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const dob = String(formData.get("dob") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const pdpaConsent = formData.get("pdpa_consent") === "on";
  const ageConfirmed = formData.get("age_confirm") === "on";
  const pickedSports = sanitizeSportsList(
    formData.getAll("preferred_sports").map(String)
  );

  if (!email || !password || !dob) {
    return { error: "Email, password, and date of birth are required." };
  }
  if (!ageConfirmed) {
    return { error: "Please tick the box to confirm you're 18 or older." };
  }
  if (!pdpaConsent) {
    return {
      error: "Please check the consent box to agree to our Sri Lanka PDPA privacy policy.",
    };
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/auth/register`, {
      method: "POST",
      headers: await authRequestHeaders(),
      body: JSON.stringify({
        email,
        password,
        dob,
        phone,
        pdpa_consent: pdpaConsent,
      }),
    });
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Registration failed.") };
  }

  const data = (await res.json()) as {
    tokens: { access_token: string; refresh_token: string };
  };
  await setAuthCookies(data.tokens.access_token, data.tokens.refresh_token);
  const store = await cookies();
  const secure = process.env.NODE_ENV === "production";
  store.set(SIGNUP_SPORTS_COOKIE, pickedSports.join(","), {
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  store.set(ACTIVE_SPORT_COOKIE, pickedSports[0], {
    sameSite: "lax",
    secure,
    path: "/",
  });
  revalidatePath("/");
  await rememberReturnTo(sanitizeNextPath(String(formData.get("next") ?? "").trim()));
  redirect("/onboarding");
}

// Carries "where to go next" (e.g. a quick challenge link) through sign-up and
// onboarding, which span several requests.
const RETURN_TO_COOKIE = "fiero_return_to";

async function rememberReturnTo(path: string | null) {
  if (!path) return;
  const store = await cookies();
  store.set(RETURN_TO_COOKIE, path, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60,
  });
}

async function takeReturnTo(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(RETURN_TO_COOKIE)?.value ?? "";
  if (raw) store.delete(RETURN_TO_COOKIE);
  return sanitizeNextPath(raw);
}

function sanitizeNextPath(raw: string): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  if (
    raw === "/" ||
    raw === "/login" ||
    raw.startsWith("/login?") ||
    raw === "/register" ||
    raw.startsWith("/register?")
  ) {
    return null;
  }
  return raw;
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = sanitizeNextPath(String(formData.get("next") ?? "").trim());

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/auth/login`, {
      method: "POST",
      headers: await authRequestHeaders(),
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Invalid email or password.") };
  }

  const data = (await res.json()) as {
    onboarding_done: boolean;
    tokens: { access_token: string; refresh_token: string };
  };
  await setAuthCookies(data.tokens.access_token, data.tokens.refresh_token);
  const store = await cookies();
  store.delete(ACTIVE_SPORT_COOKIE);
  revalidatePath("/", "layout");
  if (!data.onboarding_done) await rememberReturnTo(nextPath);
  redirect(data.onboarding_done ? (nextPath ?? "/app") : "/onboarding");
}

export async function logoutAction() {
  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;

  if (refreshToken) {
    await fetch(`${API_BASE_URL}/v1/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    }).catch(() => {});
  }

  await clearAuthCookies();
  store.delete(ACTIVE_SPORT_COOKIE);
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function completeOnboardingAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidAccessToken();
  if (!token) {
    redirect("/login");
  }

  const displayName = String(formData.get("display_name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const genderRaw = String(formData.get("gender") ?? "").trim();
  const experienceCategory = String(formData.get("experience_category") ?? "").trim();
  const matchTypePref = String(formData.get("match_type_pref") ?? "both").trim();
  const playingAreaCodes = formData
    .getAll("playing_area_codes")
    .map(String)
    .filter(Boolean);
  const availability = formData.getAll("availability").map(String).filter(Boolean);
  const preferredSports = sanitizeSportsList(
    formData.getAll("preferred_sports").map(String)
  );

  if (displayName.length < 2) {
    return { error: "Display name must be at least 2 characters." };
  }
  if (playingAreaCodes.length === 0) {
    return { error: "Select at least one Colombo playing area (up to 3)." };
  }
  if (availability.length === 0) {
    return { error: "Select at least one typical availability window." };
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/v1/onboarding`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        display_name: displayName,
        bio,
        gender: genderRaw || null,
        playing_area_codes: playingAreaCodes.slice(0, 3),
        experience_category: experienceCategory,
        availability,
        preferred_sports: preferredSports,
        match_type_pref: matchTypePref,
      }),
    });
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }

  if (!res.ok) {
    return { error: await readAPIError(res, "Could not save onboarding profile.") };
  }

  const store = await cookies();
  const secure = process.env.NODE_ENV === "production";
  store.delete(SIGNUP_SPORTS_COOKIE);
  store.set(ACTIVE_SPORT_COOKIE, preferredSports[0], {
    sameSite: "lax",
    secure,
    path: "/",
  });
  revalidatePath("/", "layout");
  revalidatePath("/profile");
  revalidatePath("/discover");
  revalidatePath("/ranks");
  redirect((await takeReturnTo()) ?? "/discover?welcome=1");
}

export async function updateProfileSettingsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidAccessToken();
  if (!token) return { error: "Session expired. Please sign in again." };

  const bio = String(formData.get("bio") ?? "").trim();
  const profileVisibility = String(formData.get("profile_visibility") ?? "public");
  const matchTypePref = String(formData.get("match_type_pref") ?? "both");
  const defaultSportRaw = String(formData.get("default_sport") ?? "").trim().toLowerCase();
  const defaultSport = VALID_SPORT_IDS.has(defaultSportRaw) ? defaultSportRaw : undefined;
  const showCasualHistory = formData.get("show_casual_history") === "on";

  try {
    const res = await fetch(`${API_BASE_URL}/v1/profile/settings`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bio,
        profile_visibility: profileVisibility,
        match_type_pref: matchTypePref,
        show_casual_history: showCasualHistory,
        ...(defaultSport ? { default_sport: defaultSport } : {}),
      }),
    });
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not update settings.") };
    }
    revalidatePath("/", "layout");
    revalidatePath("/profile");
    return { success: "Profile privacy & preferences updated." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function blockPlayerAction(targetUserId: string) {
  const token = await getValidAccessToken();
  if (!token) redirect("/login");

  await fetch(`${API_BASE_URL}/v1/players/${encodeURIComponent(targetUserId)}/block`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});

  revalidatePath("/profile");
  revalidatePath(`/players/${targetUserId}`);
  redirect("/discover");
}

export async function unblockPlayerAction(targetUserId: string) {
  const token = await getValidAccessToken();
  if (!token) redirect("/login");

  await fetch(`${API_BASE_URL}/v1/players/${encodeURIComponent(targetUserId)}/block`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});

  revalidatePath("/profile");
}

export async function reportPlayerAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await getValidAccessToken();
  if (!token) return { error: "Please sign in to submit a report." };

  const reportedUserId = String(formData.get("reported_user_id") ?? "");
  const category = String(formData.get("category") ?? "");
  const details = String(formData.get("details") ?? "").trim();

  if (details.length < 10) {
    return { error: "Please provide at least 10 characters describing the issue." };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/v1/reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        reported_user_id: reportedUserId,
        category,
        details,
      }),
    });
    if (!res.ok) {
      return { error: await readAPIError(res, "Could not submit report.") };
    }
    return { success: "Report submitted for moderation review. Thank you." };
  } catch {
    return { error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function updatePreferredSportsAction(
  sports: string[],
  activeSport?: string
): Promise<{ ok: boolean; sports: string[]; activeSport: string; error?: string }> {
  const cleaned = sanitizeSportsList(sports);
  const nextActive =
    activeSport && VALID_SPORT_IDS.has(activeSport.toLowerCase())
      ? activeSport.toLowerCase()
      : cleaned[0];

  // Session-only cookie (no maxAge): stays active across navigations, resets to default_sport on fresh app open
  const store = await cookies();
  const secure = process.env.NODE_ENV === "production";
  store.set(ACTIVE_SPORT_COOKIE, nextActive, {
    sameSite: "lax",
    secure,
    path: "/",
  });

  const token = await getValidAccessToken();
  if (!token) {
    return { ok: false, sports: cleaned, activeSport: nextActive, error: "Session expired." };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/v1/profile/settings`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        preferred_sports: cleaned,
      }),
    });
    if (!res.ok) {
      return {
        ok: false,
        sports: cleaned,
        activeSport: nextActive,
        error: await readAPIError(res, "Could not update sports."),
      };
    }
    revalidatePath("/", "layout");
    revalidatePath("/profile");
    revalidatePath("/ranks");
    revalidatePath("/discover");
    return { ok: true, sports: cleaned, activeSport: nextActive };
  } catch {
    return { ok: false, sports: cleaned, activeSport: nextActive, error: "Couldn't connect. Check your internet and try again." };
  }
}

export async function setActiveSportAction(sportId: string): Promise<string> {
  const nextActive = VALID_SPORT_IDS.has(sportId.toLowerCase())
    ? sportId.toLowerCase()
    : "badminton";
  // Session-only cookie (no maxAge): persists during navigation, resets to default_sport when opened fresh
  const store = await cookies();
  const secure = process.env.NODE_ENV === "production";
  store.set(ACTIVE_SPORT_COOKIE, nextActive, {
    sameSite: "lax",
    secure,
    path: "/",
  });
  revalidatePath("/", "layout");
  return nextActive;
}

