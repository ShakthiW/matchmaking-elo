import { Suspense } from "react";
import { getCurrentSession, resolveActiveSport } from "@/lib/auth/session";
import { SportSwitcher } from "./sport-switcher";

export async function SportSwitcherSlot({ compact = false }: { compact?: boolean }) {
  const session = await getCurrentSession();
  const activeSport = await resolveActiveSport(session);

  const preferredSports =
    session?.profile?.preferred_sports && session.profile.preferred_sports.length > 0
      ? session.profile.preferred_sports
      : [activeSport];

  return (
    <Suspense
      fallback={
        <span
          className={`inline-flex items-center rounded-full bg-volt font-extrabold uppercase tracking-wider text-volt-fg ${
            compact ? "px-2.5 py-1 text-[11px]" : "mt-0.5 px-2.5 py-0.5 text-[10px]"
          }`}
        >
          {activeSport} · S1
        </span>
      }
    >
      <SportSwitcher
        key={`${activeSport}:${preferredSports.join(",")}`}
        initialActiveSport={activeSport}
        initialPreferredSports={preferredSports}
        compact={compact}
      />
    </Suspense>
  );
}
