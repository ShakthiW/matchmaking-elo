"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  Swords,
  Trophy,
  User,
  Activity,
  Bell,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/matches", label: "Matches", icon: Swords },
  { href: "/ranks", label: "Ranks", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User },
] as const;

function isRouteActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav className="flex-1 space-y-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court ${
              active
                ? "bg-court-soft text-court-strong dark:text-court-strong"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveDesktopNav() {
  const pathname = usePathname();
  return <DesktopNavList pathname={pathname} />;
}

function MobileNavList({ pathname }: { pathname: string | null }) {
  return (
    <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              active ? "text-court" : "text-muted-foreground"
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

function ActiveMobileNav() {
  const pathname = usePathname();
  return <MobileNavList pathname={pathname} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border bg-surface px-4 py-6"
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 pb-6 mb-4 border-b border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-court text-white shadow-sm">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">
              Project Rally
            </span>
            <span className="block text-xs text-muted-foreground">
              Colombo Badminton Elo
            </span>
          </div>
        </Link>

        <Suspense fallback={<DesktopNavList pathname={null} />}>
          <ActiveDesktopNav />
        </Suspense>

        <div className="mt-6 space-y-2.5">
          <Link
            href="/notifications"
            className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors"
          >
            <Bell className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
            <span>Notifications</span>
          </Link>
          <div className="rounded-xl border border-border bg-surface-muted p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Colombo Pilot · 18+ Only</p>
            <p className="mt-1 leading-relaxed">
              BWF 3×15 &amp; 3×21 Elo singles. Approximate playing areas only.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/90 backdrop-blur-md px-4 py-3 md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-court text-white">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              Project Rally
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface-muted text-foreground"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Link>
            <span className="rounded-full bg-court-soft px-2.5 py-1 text-[11px] font-medium text-court-strong">
              Colombo Pilot
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom 5-Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
      >
        <Suspense fallback={<MobileNavList pathname={null} />}>
          <ActiveMobileNav />
        </Suspense>
      </nav>
    </div>
  );
}
