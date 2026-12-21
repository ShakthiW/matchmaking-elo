import "server-only";
import { headers } from "next/headers";

/** The public origin for links people share, e.g. https://fiero.app. */
export async function appOrigin(): Promise<string> {
  const fixed = process.env.NEXT_PUBLIC_APP_URL;
  if (fixed) return fixed.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const local = /^(localhost|127\.|\[::1\])/.test(host);
  const proto = h.get("x-forwarded-proto") ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}
