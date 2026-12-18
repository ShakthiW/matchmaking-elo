import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Banknote,
  Calendar,
  CheckCircle2,
  Compass,
  MapPin,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import { ChallengeResponseControls } from "@/components/matches/challenge-actions";
import { getGroups } from "@/lib/api/groups";
import { getColomboVenues } from "@/lib/api/rally";
import {
  discoverPlayers,
  getOpenMatches,
  getSessions,
} from "@/lib/api/matchmaking";
import { getPlayingAreas } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Discover",
};

function formatShortTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

type SearchParams = {
  welcome?: string;
  tab?: string;
  q?: string;
  area?: string;
  experience?: string;
  match_type?: string;
};

async function DiscoverWorkspace({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SearchParams>;
}) {
  const sp = await searchParamsPromise;
  const activeTab =
    sp.tab === "sessions" ||
    sp.tab === "squads" ||
    sp.tab === "open" ||
    sp.tab === "venues"
      ? sp.tab
      : "players";

  const [players, sessions, squads, openMatches, venueData, areas] = await Promise.all([
    activeTab === "players"
      ? discoverPlayers({
          q: sp.q,
          area: sp.area,
          experience: sp.experience,
          match_type: sp.match_type,
        })
      : Promise.resolve([]),
    activeTab === "sessions" ? getSessions({ area: sp.area, match_type: sp.match_type }) : Promise.resolve([]),
    activeTab === "squads" ? getGroups(false) : Promise.resolve([]),
    activeTab === "open" ? getOpenMatches() : Promise.resolve([]),
    activeTab === "venues" ? getColomboVenues("Colombo") : Promise.resolve(null),
    getPlayingAreas(),
  ]);

  const TABS = [
    { id: "players", label: "Players", icon: Users },
    { id: "sessions", label: "Group Sessions", icon: Sparkles },
    { id: "squads", label: "Squads", icon: Shield },
    { id: "open", label: "Open Matches", icon: Swords },
    { id: "venues", label: "Colombo Venues", icon: MapPin },
  ] as const;

  return (
    <div className="space-y-6">
      {sp.welcome === "1" ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-court/30 bg-court-soft/70 px-4 py-3 text-xs text-court-strong">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Welcome to Project Rally!</strong> Your player profile is active at{" "}
            <strong className="tabular-nums">1,200 Provisional Elo</strong>. Challenge a
            player, join a Colombo group session, or post an open match below.
          </span>
        </div>
      ) : null}

      {/* Header + Quick Creation CTAs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Discover</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Find Elo-compatible badminton singles players, join Colombo group session
            polls, or claim open matches.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/sessions/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-court px-4 py-2.5 text-xs font-semibold text-white hover:bg-court-strong transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Host Session Poll</span>
          </Link>
          <Link
            href="/challenges/new?mode=open"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-semibold hover:bg-surface-muted transition-colors"
          >
            <Swords className="h-3.5 w-3.5 text-court" aria-hidden="true" />
            <span>Post Open Match</span>
          </Link>
        </div>
      </div>

      {/* Mode Switcher */}
      <nav aria-label="Discovery sections" className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <Link
              key={id}
              href={`/discover?tab=${id}`}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-court text-white shadow-sm"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* TAB 1: WEIGHTED PLAYER DISCOVERY */}
      {activeTab === "players" ? (
        <div className="space-y-4">
          <form
            action="/discover"
            method="GET"
            className="rounded-2xl border border-border bg-surface p-4 grid gap-3 sm:grid-cols-4"
          >
            <input type="hidden" name="tab" value="players" />
            <input
              type="search"
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder="Search player name or city..."
              aria-label="Search players"
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-court"
            />
            <select
              name="area"
              defaultValue={sp.area ?? ""}
              aria-label="Filter by Colombo area"
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-court"
            >
              <option value="">All Colombo zones</option>
              {areas.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              name="experience"
              defaultValue={sp.experience ?? ""}
              aria-label="Filter by skill category"
              className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-court"
            >
              <option value="">Any skill tier</option>
              <option value="beginner">Beginner</option>
              <option value="recreational">Recreational</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="competitive">Competitive</option>
            </select>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-court px-3 py-2 text-xs font-semibold text-white hover:bg-court-strong"
              >
                Apply Filters
              </button>
              {sp.q || sp.area || sp.experience ? (
                <Link
                  href="/discover?tab=players"
                  className="rounded-xl border border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Link>
              ) : null}
            </div>
          </form>

          {players.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center space-y-3">
              <Compass className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-sm font-semibold">No matching players right now</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Try widening your Colombo playing zone or skill filter, or publish an
                Open Match / Group Session Poll so nearby players can join you.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  href="/challenges/new?mode=open"
                  className="rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
                >
                  Post Open Match
                </Link>
                <Link
                  href="/sessions/new"
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold"
                >
                  Host Group Session
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {players.map((p) => (
                <article
                  key={p.user_id}
                  className="rounded-2xl border border-border bg-surface p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/players/${p.slug}`}
                          className="text-sm font-bold hover:text-court transition-colors"
                        >
                          {p.display_name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {p.city} ·{" "}
                          <span className="capitalize">{p.experience_category}</span>
                          {p.distance_km !== undefined ? ` · ~${p.distance_km} km` : ""}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="block text-base font-extrabold tabular-nums">
                          {p.current_rating}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {p.rating_status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {p.compatibility ? (
                        <span className="rounded-full bg-court-soft px-2.5 py-0.5 text-[11px] font-semibold text-court-strong tabular-nums">
                          {p.compatibility.total}% match
                        </span>
                      ) : null}
                      {p.elo_diff !== undefined ? (
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] text-muted-foreground tabular-nums">
                          {p.elo_diff >= 0 ? `+${p.elo_diff}` : p.elo_diff} Elo
                        </span>
                      ) : null}
                      <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] text-muted-foreground tabular-nums">
                        {p.reliability_score}% reliable
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                    <Link
                      href={`/players/${p.slug}`}
                      className="text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      View profile
                    </Link>
                    <Link
                      href={`/challenges/new?opponent=${encodeURIComponent(p.user_id)}&name=${encodeURIComponent(p.display_name)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-court px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-court-strong transition-colors"
                    >
                      <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Challenge</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 2: GROUP SESSION POLLS (POLLSMASH+ WITH ELO & LKR SPLIT) */}
      {activeTab === "sessions" ? (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center space-y-3">
              <Sparkles className="mx-auto h-7 w-7 text-court" aria-hidden="true" />
              <h2 className="text-sm font-semibold">No upcoming Colombo sessions yet</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Start a session poll for your badminton group with 1-tap RSVP, auto
                FIFO waitlist, Elo gating, and LKR court + shuttle cost splitting.
              </p>
              <Link
                href="/sessions/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Host First Session Poll</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {sessions.map((s) => {
                const full = s.confirmed_count >= s.max_players;
                return (
                  <Link
                    key={s.id}
                    href={`/sessions/${s.id}`}
                    className="rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-3 hover:border-court/50 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            full
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-court-soft text-court-strong"
                          }`}
                        >
                          {full
                            ? "Full · Waitlist"
                            : `${s.max_players - s.confirmed_count} ${s.max_players - s.confirmed_count === 1 ? "spot" : "spots"} left`}
                        </span>
                        <span className="text-[11px] font-medium capitalize text-muted-foreground">
                          {s.match_type}
                        </span>
                      </div>
                      <h2 className="text-base font-bold leading-snug">{s.title}</h2>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-court" aria-hidden="true" />
                        <span>{formatShortTime(s.starts_at)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-court" aria-hidden="true" />
                        <span>
                          {s.venue_name} · {s.playing_area}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                      <span className="font-semibold tabular-nums">
                        {s.confirmed_count}/{s.max_players} in
                        {s.waitlist_count > 0 ? ` (+${s.waitlist_count} WL)` : ""}
                      </span>
                      {s.per_player_lkr > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-court tabular-nums">
                          <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                          ~LKR {s.per_player_lkr.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Free / Pay at court</span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 2B: COLOMBO SQUADS */}
      {activeTab === "squads" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold tracking-tight">
              Colombo Badminton Squads ({squads.length})
            </h2>
            <Link
              href="/squads/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-court px-3.5 py-2 text-xs font-semibold text-white hover:bg-court-strong"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create Squad</span>
            </Link>
          </div>

          {squads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center space-y-3">
              <Users className="mx-auto h-7 w-7 text-court" aria-hidden="true" />
              <h3 className="text-sm font-semibold">No Colombo squads created yet</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Save your regular club crew (MBA, university, or weekly court group) to
                invite everyone in 1 tap and run a private Squad Elo Ladder.
              </p>
              <Link
                href="/squads/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create First Squad</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {squads.map((g) => (
                <Link
                  key={g.id}
                  href={`/squads/${g.slug}`}
                  className="rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-3 hover:border-court/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold">{g.name}</h3>
                      {g.viewer_role ? (
                        <span className="rounded-full bg-court-soft px-2.5 py-0.5 text-[11px] font-semibold text-court-strong capitalize">
                          {g.viewer_role.replace("_", " ")}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {g.playing_area} · Led by {g.owner_name}
                    </p>
                    {g.description ? (
                      <p className="mt-1.5 text-xs text-foreground/80 line-clamp-2">
                        {g.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                    <span className="font-semibold tabular-nums">
                      {g.member_count} {g.member_count === 1 ? "member" : "members"}
                    </span>
                    <span className="font-semibold text-court">Open Squad →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: OPEN MATCHES */}
      {activeTab === "open" ? (
        <div className="space-y-3">
          {openMatches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center space-y-3">
              <Swords className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-sm font-semibold">No open 1v1 requests right now</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Publish an open singles match with your preferred Colombo court and time
                so any compatible player can accept it.
              </p>
              <Link
                href="/challenges/new?mode=open"
                className="inline-block rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white"
              >
                Post Open Match
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {openMatches.map((m) => (
                <article
                  key={m.id}
                  className="rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/players/${m.challenger_slug}`}
                        className="text-sm font-bold hover:text-court"
                      >
                        {m.challenger_name}
                      </Link>
                      <span className="rounded-full bg-court-soft px-2.5 py-0.5 text-[11px] font-semibold text-court-strong tabular-nums">
                        {m.challenger_rating} Elo · {m.match_type}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatShortTime(m.proposed_at)} · {m.venue_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Area: {m.playing_area}
                    </p>
                    {m.message ? (
                      <p className="text-xs italic text-foreground/80">&ldquo;{m.message}&rdquo;</p>
                    ) : null}
                  </div>

                  <div className="pt-2 border-t border-border">
                    {m.is_mine ? (
                      <span className="text-xs text-muted-foreground">
                        Your open match (waiting for an opponent)
                      </span>
                    ) : (
                      <ChallengeResponseControls
                        challengeId={m.id}
                        canRespond={true}
                        canCancel={false}
                        mode="open"
                      />
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 4: CURATED COLOMBO VENUES */}
      {activeTab === "venues" && venueData ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight">
              Curated Colombo Playing Venues ({venueData.total})
            </h2>
            <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {venueData.cached ? "Served from Redis Cache" : "Served from Postgres"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {venueData.venues.map((venue) => (
              <article
                key={venue.id}
                className="rounded-2xl border border-border bg-surface p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold leading-snug">{venue.name}</h3>
                    <span className="shrink-0 rounded-full bg-court-soft px-2 py-0.5 text-[11px] font-medium text-court-strong tabular-nums">
                      {venue.court_count} courts
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {venue.area} · {venue.city}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/80">
                    {venue.address}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border text-[11px] text-muted-foreground">
                  <span className="capitalize">
                    {venue.surface_type.replaceAll("_", " ")} surface
                  </span>
                  <span>External court booking</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
        <Shield className="h-4 w-4 text-court shrink-0" aria-hidden="true" />
        <span>
          Privacy-first location: only approximate playing areas and recognized public
          courts are shown — never home addresses or live GPS.
        </span>
      </div>
    </div>
  );
}

export default function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-14 rounded-2xl bg-surface-muted animate-pulse" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 rounded-2xl border border-border bg-surface animate-pulse"
              />
            ))}
          </div>
        </div>
      }
    >
      <DiscoverWorkspace searchParamsPromise={searchParams} />
    </Suspense>
  );
}
