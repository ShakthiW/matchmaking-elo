import { getCurrentSession } from "@/lib/auth/session";

// Plain <a> on purpose: leaving the landing is a full page load, so none of the
// landing's scoped styles or scroll runtime outlive it inside the app.

export function GuestCta({ withSport = false, small = false }: { withSport?: boolean; small?: boolean }) {
  return (
    <a
      className={`fl-btn fl-btn--primary ${small ? "fl-btn--sm" : "fl-btn--lg"}`}
      href={withSport ? "/register?sport=badminton" : "/register"}
      data-fl-cta-sport={withSport ? "" : undefined}
    >
      Get your rating
    </a>
  );
}

export async function SessionCta({ withSport = false, small = false }: { withSport?: boolean; small?: boolean }) {
  const session = await getCurrentSession();
  if (!session) return <GuestCta withSport={withSport} small={small} />;
  const href = session.onboarding_done ? "/app" : "/onboarding";
  return (
    <a className={`fl-btn fl-btn--primary ${small ? "fl-btn--sm" : "fl-btn--lg"}`} href={href}>
      {session.onboarding_done ? "Go to app" : "Finish setup"}
    </a>
  );
}

export function GuestHeadAuth() {
  return (
    <a className="fl-signin" href="/login">
      Sign in
    </a>
  );
}

export async function SessionHeadAuth() {
  const session = await getCurrentSession();
  if (!session) return <GuestHeadAuth />;
  return (
    <span className="fl-signin fl-signin--muted">Signed in</span>
  );
}
