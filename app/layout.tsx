import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/shell/app-shell";
import {
  MatchesBadgePill,
  NotificationBadgePill,
} from "@/components/shell/nav-badges";
import { SportSwitcherSlot } from "@/components/shell/sport-switcher-slot";
import { ToastRegion } from "@/components/ui/toast-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "Fiero — Play. Rank. Rise.",
    template: "%s · Fiero",
  },
  description:
    "Find matched opponents nearby, host 1-tap group sessions, record verified scores, and earn your Fiero Elo rating — launching with Badminton in Colombo.",
  applicationName: "Fiero",
  openGraph: {
    title: "Fiero — Play. Rank. Rise.",
    description:
      "Find matched opponents, run 1-tap squad sessions, and earn your official Fiero Elo rating.",
    siteName: "Fiero",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fiero — Play. Rank. Rise.",
    description:
      "Find matched opponents, run 1-tap squad sessions, and earn your official Fiero Elo rating.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#061116" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Tiny synchronous FOUC-prevention script matching Modern Web Guidance dark-mode-toggle
const COLOR_SCHEME_INIT = `try{var s=localStorage.getItem("rally-color-scheme");if(s==="light"||s==="dark"){var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=s;document.documentElement.dataset.theme=s;}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT }} />
      </head>
      <body suppressHydrationWarning className="min-h-full">
        <AppShell
          notificationBadge={
            <Suspense fallback={null}>
              <NotificationBadgePill />
            </Suspense>
          }
          mobileNotificationBadge={
            <Suspense fallback={null}>
              <NotificationBadgePill compact />
            </Suspense>
          }
          matchesBadge={
            <Suspense fallback={null}>
              <MatchesBadgePill />
            </Suspense>
          }
          mobileMatchesBadge={
            <Suspense fallback={null}>
              <MatchesBadgePill compact />
            </Suspense>
          }
          sportSwitcher={
            <Suspense
              fallback={
                <span className="mt-0.5 inline-flex items-center rounded-full bg-volt px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-volt-fg">
                  Badminton · S1
                </span>
              }
            >
              <SportSwitcherSlot />
            </Suspense>
          }
          mobileSportSwitcher={
            <Suspense
              fallback={
                <span className="rounded-full bg-volt px-2.5 py-1 text-[11px] font-extrabold text-volt-fg">
                  Badminton · S1
                </span>
              }
            >
              <SportSwitcherSlot compact />
            </Suspense>
          }
        >
          {children}
        </AppShell>
        <ToastRegion />
      </body>
    </html>
  );
}
