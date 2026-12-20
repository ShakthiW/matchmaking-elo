import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:8080";
const ACCESS_COOKIE = "rally_access_token";
const REFRESH_COOKIE = "rally_refresh_token";

const PUBLIC_ROUTES = new Set(["/", "/login", "/register"]);
const AUTH_ROUTES = new Set(["/login", "/register"]);

function isJwtUnexpired(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown; typ?: unknown };
    if (typeof payload.exp !== "number") return false;
    if (payload.typ !== undefined && payload.typ !== "access") return false;
    return payload.exp > Math.floor(Date.now() / 1000) + 5;
  } catch {
    return false;
  }
}

function getSafeNextPath(raw: string | null): string | null {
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

// Next.js 16 Proxy: serves the public landing page at `/` for visitors,
// auto-redirects signed-in players from `/` / `/login` / `/register` into `/app`,
// strictly protects all player app routes (no guest mode), and rotates JWT tokens.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublicRoute = PUBLIC_ROUTES.has(pathname);
  const isExplicitExpired =
    pathname === "/login" && request.nextUrl.searchParams.get("expired") === "1";

  // If redirected back to /login?expired=1 after a revoked/invalid token, clear cookies and render login cleanly.
  if (isExplicitExpired) {
    const response = NextResponse.next();
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return response;
  }

  const rawAccessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  let effectiveAccess =
    rawAccessToken && isJwtUnexpired(rawAccessToken) ? rawAccessToken : undefined;
  let rotatedTokens: { access_token: string; refresh_token: string } | null = null;
  const clearStaleAccess = Boolean(rawAccessToken && !effectiveAccess);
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
      // Backend temporarily unreachable; fall through to auth gate
    }
  }

  const hasSession = Boolean(effectiveAccess);

  // Strictly block all guest access on app routes outside `/`, `/login`, and `/register`
  if (!isPublicRoute && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    const fullTarget = `${pathname}${search}`;
    if (pathname !== "/app" && getSafeNextPath(fullTarget)) {
      loginUrl.searchParams.set("next", fullTarget);
    }
    const redirectRes = NextResponse.redirect(loginUrl);
    if (clearStaleAccess) redirectRes.cookies.delete(ACCESS_COOKIE);
    if (clearStaleRefresh) redirectRes.cookies.delete(REFRESH_COOKIE);
    return redirectRes;
  }

  // Signed-in players visiting `/login` or `/register` auto-redirect straight to `/app`
  // (`/` remains viewable for everyone with a dynamic "Go to App" CTA)
  if (AUTH_ROUTES.has(pathname) && hasSession) {
    const safeNext = getSafeNextPath(request.nextUrl.searchParams.get("next"));
    const targetPath = safeNext ?? "/app";
    const redirectRes = NextResponse.redirect(new URL(targetPath, request.url));
    const secure = process.env.NODE_ENV === "production";
    if (rotatedTokens) {
      redirectRes.cookies.set(ACCESS_COOKIE, rotatedTokens.access_token, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 15,
      });
      redirectRes.cookies.set(REFRESH_COOKIE, rotatedTokens.refresh_token, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60 * 24 * 14,
      });
    }
    return redirectRes;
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
  } else {
    if (clearStaleAccess) response.cookies.delete(ACCESS_COOKIE);
    if (clearStaleRefresh) response.cookies.delete(REFRESH_COOKIE);
  }

  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|landing/|sw.js|favicon.ico|manifest.webmanifest|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|webp|ico|webmanifest)$).*)",
  ],
};
