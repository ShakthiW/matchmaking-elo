"use client";

import { Suspense, ViewTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Compass,
  Home,
  MessageCircle,
  Swords,
  Trophy,
  User,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { TourProvider, TourTriggerButton } from "@/components/tour/tour-provider";
import { RealtimeProvider, UnreadMessagesBadge } from "@/components/chat/realtime-provider";

const NAV_ITEMS = [
  { href: "/app", label: "Home", icon: Home, tourId: "nav-home" },
  { href: "/discover", label: "Discover", icon: Compass, tourId: "nav-discover" },
  { href: "/matches", label: "Matches", icon: Swords, tourId: "nav-matches" },
  { href: "/ranks", label: "Ranks", icon: Trophy, tourId: "nav-ranks" },
  { href: "/profile", label: "Profile", icon: User, tourId: "nav-profile" },
] as const;

const AUTH_ROUTES = new Set(["/login", "/register"]);

function isRouteActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopNavList({
  pathname,
  matchesBadge,
}: {
  pathname: string | null;
  matchesBadge?: React.ReactNode;
}) {
  return (
    <nav className="flex-1 space-y-1.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon, tourId }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            data-tour={tourId}
            aria-current={active ? "page" : undefined}
            className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court ${
              active
                ? "bg-court-soft text-court-strong border border-court/25 shadow-xs"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground border border-transparent"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon
                className={`h-4.5 w-4.5 shrink-0 ${
                  active ? "text-court-strong" : "group-hover:text-foreground"
                }`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </span>
            <span className="flex items-center gap-1.5">
              {href === "/matches" ? matchesBadge : null}
              {active ? (
                <span
                  className="h-2 w-2 rounded-full bg-volt ring-2 ring-court/30"
                  aria-hidden="true"
                />
              ) : null}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavList({
  pathname,
  mobileMatchesBadge,
}: {
  pathname: string | null;
  mobileMatchesBadge?: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon, tourId }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            data-tour={tourId}
            aria-current={active ? "page" : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
              active ? "text-court-strong" : "text-muted-foreground"
            }`}
          >
            <span
              className={`relative flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                active ? "bg-court-soft" : ""
              }`}
            >
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              {href === "/matches" ? mobileMatchesBadge : null}
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

type AppShellProps = {
  children: React.ReactNode;
  notificationBadge?: React.ReactNode;
  mobileNotificationBadge?: React.ReactNode;
  matchesBadge?: React.ReactNode;
  mobileMatchesBadge?: React.ReactNode;
  sportSwitcher?: React.ReactNode;
  mobileSportSwitcher?: React.ReactNode;
};

function AppShellInner({
  children,
  notificationBadge,
  mobileNotificationBadge,
  matchesBadge,
  mobileMatchesBadge,
  sportSwitcher,
  mobileSportSwitcher,
}: AppShellProps) {
  const pathname = usePathname();
  const isLandingPage = pathname === "/";
  // Quick challenge links get the same clean, centered layout: guests open
  // them, and the challenger shows the QR code full-screen at the court.
  const isAuthPage = Boolean(
    pathname && (AUTH_ROUTES.has(pathname) || pathname.startsWith("/c/"))
  );

  if (isLandingPage) {
    return (
      <div className="min-h-dvh bg-background text-foreground flex flex-col">
        <ViewTransition>{children}</ViewTransition>
      </div>
    );
  }

  if (isAuthPage) {
    return (
      <div className="min-h-dvh bg-background text-foreground flex flex-col">
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 sm:py-12 flex flex-col justify-center">
          <ViewTransition>{children}</ViewTransition>
        </main>
      </div>
    );
  }

  return (
    <RealtimeProvider>
      <TourProvider>
        <div className="min-h-dvh bg-background text-foreground flex flex-col md:flex-row">
          {/* Desktop Sidebar */}
          <aside
            aria-label="Primary navigation"
            className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border bg-surface px-4 py-5"
          >
            <div className="flex items-center gap-3 px-2 pb-5 mb-4 border-b border-border">
              <Link
                href="/app"
                aria-label="Fiero Home"
                className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court"
              >
                <BrandMark size="md" />
              </Link>
              <div className="leading-tight min-w-0">
                <Link
                  href="/app"
                  className="block text-sm font-black italic tracking-wide uppercase hover:text-court-strong transition-colors"
                >
                  FIERO
                </Link>
                {sportSwitcher ?? (
                  <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-volt px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-volt-fg">
                    Badminton · S1
                  </span>
                )}
              </div>
            </div>

            <DesktopNavList pathname={pathname} matchesBadge={matchesBadge} />

            <div className="mt-6 space-y-2.5">
              <Link
                href="/messages"
                aria-current={isRouteActive(pathname, "/messages") ? "page" : undefined}
                className="flex items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs font-semibold text-foreground hover:border-court/40 hover:bg-surface-muted transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
                  <span>Messages</span>
                </span>
                <UnreadMessagesBadge />
              </Link>
              <Link
                href="/notifications"
                data-tour="nav-notifications"
                className="flex items-center justify-between rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs font-semibold text-foreground hover:border-court/40 hover:bg-surface-muted transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Bell className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
                  <span>Notifications</span>
                </span>
                <span className="flex items-center gap-1.5">
                  {notificationBadge}
                </span>
              </Link>

              <TourTriggerButton variant="sidebar" />

              <div className="rounded-2xl rally-hero p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-hero-fg">Fiero Arena</p>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-hero-muted">
                  Badminton, padel, pickleball &amp; tennis ratings.
                </p>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col md:pl-64">
            {/* Mobile Top Bar */}
            <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/90 backdrop-blur-md px-4 py-2.5 md:hidden">
              <Link href="/app" className="flex items-center gap-2.5">
                <BrandMark size="sm" />
                <span className="text-sm font-black italic tracking-wide uppercase">
                  FIERO
                </span>
              </Link>
              <div className="flex items-center gap-2">
                <TourTriggerButton variant="mobile-icon" />
                <Link
                  href="/messages"
                  aria-label="Messages"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-muted text-foreground hover:border-court/40"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <UnreadMessagesBadge compact />
                </Link>
                <Link
                  href="/notifications"
                  data-tour="nav-notifications"
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-muted text-foreground hover:border-court/40"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {mobileNotificationBadge}
                </Link>
                {mobileSportSwitcher ?? (
                  <span className="rounded-full bg-volt px-2.5 py-1 text-[11px] font-extrabold text-volt-fg">
                    Badminton · S1
                  </span>
                )}
              </div>
            </header>

            <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-10">
              <ViewTransition>{children}</ViewTransition>
            </main>
          </div>

          {/* Mobile Bottom 5-Tab Bar */}
          <nav
            aria-label="Mobile navigation"
            className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
          >
            <MobileNavList
              pathname={pathname}
              mobileMatchesBadge={mobileMatchesBadge}
            />
          </nav>
        </div>
      </TourProvider>
    </RealtimeProvider>
  );
}

export function AppShell(props: AppShellProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh bg-background text-foreground flex flex-col">
          <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 sm:py-12">
            {props.children}
          </main>
        </div>
      }
    >
      <AppShellInner {...props} />
    </Suspense>
  );
}
