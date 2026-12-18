import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";
const ACCESS_COOKIE = "rally_access_token";
const REFRESH_COOKIE = "rally_refresh_token";

// Next.js 16 Proxy: handles transparent JWT refresh rotation, optimistic auth redirects,
// and security headers.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  let effectiveAccess = accessToken;
  let rotatedTokens: { access_token: string; refresh_token: string } | null = null;
  let clearStaleRefresh = false;

  // Transparently rotate expired 15m access token using valid 14d refresh token
  if (!effectiveAccess && refreshToken) {
    try {
      const res = await fetch(`${API_BASE_URL}/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
        signal: AbortSignal.timeout(2500),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          tokens?: { access_token: string; refresh_token: string };
        };
        if (data.tokens?.access_token && data.tokens?.refresh_token) {
          effectiveAccess = data.tokens.access_token;
          rotatedTokens = data.tokens;
        }
      } else if (res.status === 401) {
        clearStaleRefresh = true;
      }
    } catch {
      // Backend temporarily unreachable; proceed gracefully
    }
  }

  const hasSession = Boolean(effectiveAccess);

  const protectedPaths = ["/onboarding", "/challenges/new", "/sessions/new", "/squads/new"];
  if (protectedPaths.some((p) => pathname.startsWith(p)) && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if ((pathname === "/login" || pathname === "/register") && hasSession) {
    return NextResponse.redirect(new URL("/profile", request.url));
  }

  const requestHeaders = new Headers(request.headers);
  if (rotatedTokens) {
    requestHeaders.set("x-rally-access-token", rotatedTokens.access_token);
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  const secure = process.env.NODE_ENV === "production";
  if (rotatedTokens) {
    response.cookies.set(ACCESS_COOKIE, rotatedTokens.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 15,
    });
    response.cookies.set(REFRESH_COOKIE, rotatedTokens.refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  } else if (clearStaleRefresh) {
    response.cookies.delete(REFRESH_COOKIE);
  }

  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
