function Skel({
  className = "",
  hero = false,
}: {
  className?: string;
  hero?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`${hero ? "skeleton-hero-box" : "skeleton-box"} ${className}`}
    />
  );
}

/** Home — Dashboard Hero (Elo Stadium Card + Next On Court) */
export function HomeHeroSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading player dashboard"
      aria-busy="true"
      className="space-y-4"
    >
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-7 rally-hero rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <Skel hero className="h-6 w-36 rounded-full" />
              <Skel hero className="h-6 w-24 rounded-full" />
            </div>
            <Skel hero className="h-4 w-24 rounded-md" />
          </div>
          <div className="flex items-baseline gap-3">
            <Skel hero className="h-12 w-36 rounded-xl" />
            <Skel hero className="h-5 w-28 rounded-md" />
            <Skel hero className="h-6 w-16 rounded-lg" />
          </div>
          <div className="max-w-md space-y-2">
            <Skel hero className="h-2.5 w-full rounded-full" />
            <div className="flex justify-between">
              <Skel hero className="h-3 w-12 rounded" />
              <Skel hero className="h-3 w-28 rounded" />
              <Skel hero className="h-3 w-12 rounded" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
            <div className="space-y-1.5">
              <Skel hero className="h-3 w-20 rounded" />
              <Skel hero className="h-7 w-14 rounded-lg" />
            </div>
            <div className="space-y-1.5">
              <Skel hero className="h-3 w-24 rounded" />
              <Skel hero className="h-7 w-14 rounded-lg" />
            </div>
          </div>
        </div>

        <div className="md:col-span-5 rally-card rounded-3xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Skel className="h-5 w-32 rounded-md" />
              <Skel className="h-5 w-20 rounded-full" />
            </div>
            <div className="rounded-2xl border border-border bg-surface-muted/40 p-4 space-y-2">
              <Skel className="h-4 w-44 rounded" />
              <Skel className="h-3 w-36 rounded" />
              <Skel className="h-3 w-28 rounded" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <Skel key={i} className="h-10 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Home — Full Page Skeleton (for app/loading.tsx) */
export function HomePageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Home"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skel className="h-3.5 w-48 rounded" />
          <Skel className="h-8 w-72 rounded-xl" />
        </div>
        <Skel className="h-11 w-44 rounded-xl" />
      </div>
      <Skel className="h-10 w-full rounded-xl" />
      <HomeHeroSkeleton />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rally-card rounded-2xl p-5 space-y-3">
            <div className="flex justify-between">
              <Skel className="h-3.5 w-28 rounded" />
              <Skel className="h-7 w-7 rounded-lg" />
            </div>
            <Skel className="h-7 w-24 rounded-lg" />
            <Skel className="h-3 w-40 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Discover — Players / Sessions / Squads / Open Matches / Venues */
export function DiscoverSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Discover"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skel className="h-3.5 w-40 rounded" />
          <Skel className="h-8 w-36 rounded-xl" />
          <Skel className="h-4 w-72 max-w-full rounded" />
        </div>
        <div className="flex gap-2">
          <Skel className="h-10 w-36 rounded-xl" />
          <Skel className="h-10 w-32 rounded-xl" />
        </div>
      </div>

      {/* Horizontal pill tab strip */}
      <div className="flex gap-2 overflow-hidden">
        {[96, 128, 92, 124, 132].map((w, i) => (
          <div
            key={i}
            style={{ width: `${w}px` }}
            className="skeleton-box h-9 shrink-0 rounded-full"
            aria-hidden="true"
          />
        ))}
      </div>

      {/* 3-col instant filter bar */}
      <div className="rally-card rounded-2xl p-4 grid gap-3 sm:grid-cols-3">
        <Skel className="h-9 rounded-xl" />
        <Skel className="h-9 rounded-xl" />
        <Skel className="h-9 rounded-xl" />
      </div>

      {/* 2-col player / session cards */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rally-card rounded-2xl p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 flex-1">
                <Skel className="h-4 w-36 rounded" />
                <Skel className="h-3 w-44 rounded" />
              </div>
              <Skel className="h-11 w-16 rounded-xl shrink-0" />
            </div>
            <div className="flex gap-1.5">
              <Skel className="h-5 w-20 rounded-full" />
              <Skel className="h-5 w-20 rounded-full" />
              <Skel className="h-5 w-24 rounded-full" />
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <Skel className="h-3.5 w-20 rounded" />
              <Skel className="h-8 w-24 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Matches List */
export function MatchesBoardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading matches"
      aria-busy="true"
      className="space-y-5"
    >
      <div className="flex gap-2 overflow-hidden">
        {[106, 114, 152, 110, 96].map((w, i) => (
          <div
            key={i}
            style={{ width: `${w}px` }}
            className="skeleton-box h-8 shrink-0 rounded-full"
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rally-card rounded-2xl p-5 space-y-3">
            <div className="flex justify-between">
              <Skel className="h-5 w-32 rounded-full" />
              <Skel className="h-4 w-20 rounded" />
            </div>
            <Skel className="h-4 w-40 rounded" />
            <Skel className="h-3.5 w-48 rounded" />
            <Skel className="h-3.5 w-52 rounded" />
            <div className="flex justify-between pt-2.5 border-t border-border">
              <Skel className="h-3 w-28 rounded" />
              <Skel className="h-3.5 w-24 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MatchesPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skel className="h-3.5 w-32 rounded" />
          <Skel className="h-8 w-36 rounded-xl" />
          <Skel className="h-4 w-80 max-w-full rounded" />
        </div>
        <Skel className="h-7 w-48 rounded-full" />
      </div>
      <MatchesBoardSkeleton />
    </div>
  );
}

/** Match Detail */
export function MatchDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading match details"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="flex justify-between">
        <Skel className="h-4 w-28 rounded" />
        <Skel className="h-4 w-32 rounded" />
      </div>

      {/* Floodlit Head-to-Head Hero */}
      <div className="rally-hero rounded-3xl p-6 space-y-5">
        <div className="flex justify-between gap-2">
          <Skel hero className="h-7 w-52 rounded-full" />
          <Skel hero className="h-6 w-28 rounded-full" />
        </div>
        <div className="grid grid-cols-11 items-center gap-3">
          <div className="col-span-5 rounded-2xl border border-white/15 bg-white/6 p-4 flex flex-col items-center gap-2">
            <Skel hero className="h-5 w-28 rounded" />
            <Skel hero className="h-3.5 w-20 rounded" />
            <Skel hero className="h-5 w-16 rounded-lg" />
          </div>
          <div className="col-span-1 text-center text-xs font-black text-volt/60">
            VS
          </div>
          <div className="col-span-5 rounded-2xl border border-white/15 bg-white/6 p-4 flex flex-col items-center gap-2">
            <Skel hero className="h-5 w-28 rounded" />
            <Skel hero className="h-3.5 w-20 rounded" />
            <Skel hero className="h-5 w-16 rounded-lg" />
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-3 pt-4 border-t border-white/15">
          <Skel hero className="h-4 w-36 rounded" />
          <Skel hero className="h-4 w-40 rounded" />
          <Skel hero className="h-4 w-28 rounded" />
        </div>
      </div>

      {/* Scoreboard / Recorder Card */}
      <div className="rally-card rounded-2xl p-6 space-y-4">
        <Skel className="h-5 w-44 rounded" />
        <Skel className="h-24 w-full rounded-2xl" />
        <Skel className="h-24 w-full rounded-2xl" />
        <Skel className="h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}

/** Ranks / Leaderboard */
export function LeaderboardContentSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading leaderboard"
      aria-busy="true"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[102, 108, 76, 104].map((w, i) => (
            <div
              key={i}
              style={{ width: `${w}px` }}
              className="skeleton-box h-8 rounded-full"
              aria-hidden="true"
            />
          ))}
        </div>
        <Skel className="h-9 w-72 max-w-full rounded-xl" />
      </div>

      {/* Sticky Your Standing Stadium Banner */}
      <div className="rally-hero rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skel hero className="h-10 w-10 rounded-xl" />
          <div className="space-y-1.5">
            <Skel hero className="h-4 w-44 rounded" />
            <Skel hero className="h-3 w-32 rounded" />
          </div>
        </div>
        <div className="space-y-1.5 text-right">
          <Skel hero className="h-5 w-24 rounded ml-auto" />
          <Skel hero className="h-3 w-20 rounded ml-auto" />
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="rally-card rounded-2xl overflow-hidden">
        <div className="h-10 bg-surface-muted/70 border-b border-border" />
        <div className="divide-y divide-border">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Skel className="h-8 w-8 rounded-xl shrink-0" />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Skel className="h-4 w-32 rounded" />
                    <Skel className="h-5 w-20 rounded-full" />
                  </div>
                  <Skel className="h-3 w-28 rounded" />
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <Skel className="h-5 w-14 rounded" />
                <div className="flex gap-1">
                  <Skel className="h-5 w-5 rounded-md" />
                  <Skel className="h-5 w-5 rounded-md" />
                  <Skel className="h-5 w-5 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RanksPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <Skel className="h-3.5 w-36 rounded" />
          <Skel className="h-8 w-44 rounded-xl" />
          <Skel className="h-4 w-80 max-w-full rounded" />
        </div>
        <Skel className="h-8 w-36 rounded-full" />
      </div>
      <LeaderboardContentSkeleton />
    </div>
  );
}

/** Profile & Public Player Profile */
export function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading player profile"
      aria-busy="true"
      className="space-y-6"
    >
      {/* Stadium Profile Hero */}
      <div className="rally-hero rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Skel hero className="h-16 w-16 rounded-2xl shrink-0" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skel hero className="h-6 w-40 rounded-lg" />
              <Skel hero className="h-5 w-24 rounded-full" />
            </div>
            <Skel hero className="h-3.5 w-56 max-w-full rounded" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skel hero className="h-9 w-28 rounded-xl" />
          <Skel hero className="h-9 w-24 rounded-xl" />
        </div>
      </div>

      {/* 4 Stat KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rally-card rounded-2xl p-4 space-y-2">
            <Skel className="h-3 w-20 rounded" />
            <Skel className="h-7 w-16 rounded-lg" />
            <Skel className="h-3 w-24 rounded" />
          </div>
        ))}
      </div>

      {/* Rating Progression Chart */}
      <div className="rally-card rounded-2xl p-5 space-y-3">
        <div className="flex justify-between">
          <Skel className="h-4 w-36 rounded" />
          <Skel className="h-5 w-28 rounded" />
        </div>
        <Skel className="h-32 w-full rounded-xl" />
      </div>

      {/* Zones + History */}
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-5 rally-card rounded-2xl p-5 space-y-3">
          <Skel className="h-4 w-40 rounded" />
          <div className="flex flex-wrap gap-1.5">
            <Skel className="h-7 w-28 rounded-full" />
            <Skel className="h-7 w-32 rounded-full" />
          </div>
        </div>
        <div className="md:col-span-7 rally-card rounded-2xl p-5 space-y-3">
          <Skel className="h-4 w-44 rounded" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex justify-between py-1">
              <Skel className="h-8 w-48 rounded-lg" />
              <Skel className="h-5 w-12 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Session Poll Detail */
export function SessionDetailSkeleton({
  label = "Loading badminton session",
}: {
  label?: string;
} = {}) {
  return (
    <div
      role="status"
      aria-label={label}
      aria-busy="true"
      className="space-y-6"
    >
      <div className="rally-hero rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          <Skel hero className="h-6 w-16 rounded-full" />
          <Skel hero className="h-6 w-20 rounded-full" />
          <Skel hero className="h-6 w-20 rounded-full" />
          <Skel hero className="h-6 w-36 rounded-full" />
        </div>
        <Skel hero className="h-8 w-72 max-w-full rounded-xl" />
        <div className="grid gap-2 sm:grid-cols-2">
          <Skel hero className="h-4 w-48 rounded" />
          <Skel hero className="h-4 w-56 rounded" />
        </div>
        <Skel hero className="h-2.5 w-full rounded-full" />
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Skel hero className="h-10 w-36 rounded-xl" />
          <Skel hero className="h-10 w-40 rounded-xl" />
        </div>
      </div>

      {/* LKR Split */}
      <div className="rally-card rounded-2xl p-5 space-y-3">
        <div className="flex justify-between">
          <Skel className="h-4 w-40 rounded" />
          <Skel className="h-4 w-28 rounded" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skel key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Lineup + Waitlist */}
      <div className="grid gap-4 md:grid-cols-12">
        <div className="md:col-span-7 rally-card rounded-2xl p-5 space-y-3">
          <Skel className="h-4 w-40 rounded" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex justify-between py-2">
              <div className="space-y-1.5">
                <Skel className="h-4 w-36 rounded" />
                <Skel className="h-3 w-44 rounded" />
              </div>
              <Skel className="h-7 w-20 rounded-lg" />
            </div>
          ))}
        </div>
        <div className="md:col-span-5 rally-card rounded-2xl p-5 space-y-3">
          <Skel className="h-4 w-36 rounded" />
          <Skel className="h-20 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/** Squad Detail */
export function SquadDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading squad"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="rally-hero rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5">
            <Skel hero className="h-5 w-40 rounded-full" />
            <Skel hero className="h-8 w-64 max-w-full rounded-xl" />
            <Skel hero className="h-3.5 w-48 rounded" />
          </div>
          <div className="flex gap-2">
            <Skel hero className="h-10 w-40 rounded-xl" />
            <Skel hero className="h-10 w-28 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="rally-card rounded-2xl p-5 space-y-3">
        <Skel className="h-4 w-48 rounded" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skel className="h-24 rounded-xl" />
          <Skel className="h-24 rounded-xl" />
        </div>
      </div>

      <div className="rally-card rounded-2xl p-5 space-y-3">
        <Skel className="h-4 w-52 rounded" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Skel className="h-8 w-8 rounded-xl" />
              <div className="space-y-1.5">
                <Skel className="h-4 w-36 rounded" />
                <Skel className="h-3 w-44 rounded" />
              </div>
            </div>
            <Skel className="h-5 w-16 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Notifications */
export function NotificationsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading notifications"
      aria-busy="true"
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <Skel className="h-4 w-32 rounded" />
        <Skel className="h-8 w-28 rounded-xl" />
      </div>
      <div className="space-y-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rally-card rounded-2xl p-4 space-y-2">
            <div className="flex justify-between gap-2">
              <Skel className="h-4 w-56 rounded" />
              <Skel className="h-3.5 w-20 rounded" />
            </div>
            <Skel className="h-3.5 w-full max-w-md rounded" />
            <Skel className="h-3.5 w-16 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Admin Console */
export function AdminSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading admin console"
      aria-busy="true"
      className="space-y-6"
    >
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <Skel className="h-3.5 w-44 rounded" />
          <Skel className="h-8 w-48 rounded-xl" />
        </div>
        <Skel className="h-9 w-40 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rally-card rounded-2xl p-4 space-y-2">
            <Skel className="h-3 w-24 rounded" />
            <Skel className="h-7 w-16 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="rally-card rounded-2xl p-5 space-y-3">
        <Skel className="h-4 w-48 rounded" />
        <Skel className="h-24 w-full rounded-xl" />
      </div>
      <div className="rally-card rounded-2xl p-5 space-y-3">
        <Skel className="h-4 w-40 rounded" />
        {[0, 1, 2].map((i) => (
          <Skel key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

/** Form Screen Skeleton (Sessions / Challenges / Squads / Onboarding) */
export function FormFieldsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading form"
      aria-busy="true"
      className="space-y-5"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Skel className="h-3.5 w-28 rounded" />
            <Skel className="h-10 w-full rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Skel className="h-3.5 w-24 rounded" />
            <Skel className="h-10 w-full rounded-xl" />
          </div>
        </div>
      ))}
      <Skel className="h-12 w-full rounded-xl" />
    </div>
  );
}

export function FormPageSkeleton({ maxWidth = "max-w-xl" }: { maxWidth?: string }) {
  return (
    <div className={`${maxWidth} mx-auto`}>
      <div className="rally-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <Skel className="h-3.5 w-40 rounded" />
          <Skel className="h-7 w-60 rounded-xl" />
          <Skel className="h-3.5 w-full max-w-md rounded" />
        </div>
        <FormFieldsSkeleton rows={3} />
      </div>
    </div>
  );
}

