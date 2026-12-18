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
  Trophy,
  Users,
} from "lucide-react";
import { ChallengeResponseControls } from "@/components/matches/challenge-actions";
import { PlayerFilterBar } from "@/components/discover/player-filter-bar";
import { RankTierBadge } from "@/components/ui/rank-tier-badge";
import { DiscoverSkeleton } from "@/components/ui/skeletons";
import { getGroups } from "@/lib/api/groups";
import { getTournaments } from "@/lib/api/tournaments";
import { getColomboVenues } from "@/lib/api/rally";
import {
  discoverPlayers,
  getOpenMatches,
  getSessions,
} from "@/lib/api/matchmaking";
import { getPlayingAreas, requireSession } from "@/lib/auth/session";
import { SPORTS_LIST, getSportMeta, isDoublesFormat } from "@/lib/sports";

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
  sport?: string;
  q?: string;
  area?: string;
  experience?: string;
  match_type?: string;
};

function SportFilterBar({
  activeTab,
  activeSport,
}: {
  activeTab: string;
  activeSport: string;
}) {
  const options = [
    { id: "all", label: "All Sports" },
    ...SPORTS_LIST.map((s) => ({ id: s.id, label: s.name })),
  ];
  return (
    <nav
      aria-label="Filter by sport"
      className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap"
    >
      {options.map((opt) => {
        const active = activeSport === opt.id;
        return (
          <Link
            key={opt.id}
            href={
              opt.id === "all"
                ? `/discover?tab=${activeTab}`
                : `/discover?tab=${activeTab}&sport=${opt.id}`
            }
            aria-current={active ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors ${
              active
                ? "bg-hero text-hero-fg"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-court/40"
            }`}
          >
            {opt.label}
          </Link>
        );
      })}
    </nav>
  );
}

async function DiscoverWorkspace({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SearchParams>;
}) {
  await requireSession();
  const sp = await searchParamsPromise;
  const activeTab =
    sp.tab === "sessions" ||
    sp.tab === "tournaments" ||
    sp.tab === "squads" ||
    sp.tab === "open" ||
    sp.tab === "venues"
      ? sp.tab
      : "players";

  const activeSport =
    sp.sport === "badminton" ||
    sp.sport === "padel" ||
    sp.sport === "pickleball" ||
    sp.sport === "tennis"
      ? sp.sport
      : "all";

  const [players, sessions, tournaments, squads, openMatches, venueData, areas] =
    await Promise.all([
      activeTab === "players"
        ? discoverPlayers({
            q: sp.q,
            area: sp.area,
            experience: sp.experience,
            match_type: sp.match_type,
          })
        : Promise.resolve([]),
      activeTab === "sessions"
        ? getSessions({ sport: activeSport, area: sp.area, match_type: sp.match_type })
        : Promise.resolve([]),
      activeTab === "tournaments"
        ? getTournaments({ sport: activeSport })
        : Promise.resolve([]),
      activeTab === "squads" ? getGroups(false) : Promise.resolve([]),
      activeTab === "open" ? getOpenMatches() : Promise.resolve([]),
      activeTab === "venues"
        ? getColomboVenues("Colombo", activeSport)
        : Promise.resolve(null),
      getPlayingAreas(),
    ]);

  const TABS = [
    { id: "players", label: "Players", icon: Users },
    { id: "sessions", label: "Group Sessions", icon: Sparkles },
    { id: "tournaments", label: "Tournaments", icon: Trophy },
    { id: "squads", label: "Squads", icon: Shield },
    { id: "open", label: "Open Matches", icon: Swords },
    { id: "venues", label: "Colombo Venues", icon: MapPin },
  ] as const;

  return (
    <div className="space-y-6">
      {sp.welcome === "1" ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-court/35 bg-court-soft/80 px-4 py-3 text-xs text-court-strong">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Welcome to Fiero!</strong> Your player profile is active at{" "}
            <strong className="tabular-nums">1,200 Provisional Elo</strong>. Challenge a
            player, join a Colombo group session, or post an open match below.
          </span>
        </div>
      ) : null}

      {/* Header + Quick Creation CTAs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-court-strong">
            Matchmaking &amp; Social Courts
          </p>
          <h1 className="mt-0.5 text-2xl font-black tracking-tight sm:text-3xl">
            Discover
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Find Elo-compatible badminton singles players, join Colombo group session
            polls, or claim open matches.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/sessions/new"
            className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Host Session Poll</span>
          </Link>
          <Link
            href="/tournaments/new"
            className="inline-flex items-center gap-1.5 rounded-xl border border-trophy/40 bg-trophy-soft px-4 py-2.5 text-xs font-extrabold text-trophy hover:bg-trophy hover:text-[#141004] transition-colors"
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Host Tournament</span>
          </Link>
          <Link
            href="/challenges/new?mode=open"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors"
          >
            <Swords className="h-3.5 w-3.5 text-smash" aria-hidden="true" />
            <span>Post Open Match</span>
          </Link>
        </div>
      </div>

      {/* Mode Switcher — Single-row horizontal swipe on mobile */}
      <nav
        aria-label="Discovery sections"
        className="flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <Link
              key={id}
              href={`/discover?tab=${id}`}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? "bg-court text-court-fg shadow-xs"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-court/40"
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
          <PlayerFilterBar
            areas={areas}
            initialQuery={sp.q ?? ""}
            initialArea={sp.area ?? ""}
            initialExperience={sp.experience ?? ""}
          />

          {players.length === 0 ? (
            <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-3">
              <Compass className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-sm font-bold">No matching players right now</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Try widening your Colombo playing zone or skill filter, or publish an
                Open Match / Group Session Poll so nearby players can join you.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  href="/challenges/new?mode=open"
                  className="btn-tactile-court rounded-xl px-4 py-2 text-xs font-extrabold"
                >
                  Post Open Match
                </Link>
                <Link
                  href="/sessions/new"
                  className="rounded-xl border border-border px-4 py-2 text-xs font-bold hover:bg-surface-muted"
                >
                  Host Group Session
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {players.map((p) => (
                <article
                  key={p.user_id}
                  className="rally-card rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-court/45 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/players/${p.slug}`}
                          className="text-sm font-extrabold hover:text-court-strong transition-colors block truncate"
                        >
                          {p.display_name}
                        </Link>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {p.city} ·{" "}
                          <span className="capitalize">{p.experience_category}</span>
                          {p.distance_km !== undefined ? ` · ~${p.distance_km} km` : ""}
                        </p>
                      </div>
                      <div className="text-right shrink-0 rounded-xl bg-surface-muted/80 px-2.5 py-1.5 border border-border">
                        <span className="block text-base font-black tabular-nums leading-none">
                          {p.current_rating}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {p.rating_status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <RankTierBadge rating={p.current_rating} compact />
                      {p.compatibility ? (
                        <span className="rounded-full bg-volt px-2.5 py-0.5 text-[11px] font-extrabold text-volt-fg tabular-nums">
                          {p.compatibility.total}% match
                        </span>
                      ) : null}
                      {p.elo_diff !== undefined ? (
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
                          {p.elo_diff >= 0 ? `+${p.elo_diff}` : p.elo_diff} Elo
                        </span>
                      ) : null}
                      <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
                        {p.reliability_score}% reliable
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                    <Link
                      href={`/players/${p.slug}`}
                      className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                    >
                      View profile
                    </Link>
                    <Link
                      href={`/challenges/new?opponent=${encodeURIComponent(p.user_id)}&name=${encodeURIComponent(p.display_name)}`}
                      className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold"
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

      {/* TAB 2: GROUP SESSION POLLS */}
      {activeTab === "sessions" ? (
        <div className="space-y-3">
          <SportFilterBar activeTab="sessions" activeSport={activeSport} />
          {sessions.length === 0 ? (
            <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-3">
              <Sparkles className="mx-auto h-7 w-7 text-court" aria-hidden="true" />
              <h2 className="text-sm font-bold">No upcoming Colombo sessions yet</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Start a session poll for your badminton group with 1-tap RSVP, auto
                FIFO waitlist, Elo gating, and LKR court + shuttle cost splitting.
              </p>
              <Link
                href="/sessions/new"
                className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Host First Session Poll</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {sessions.map((s) => {
                const full = s.confirmed_count >= s.max_players;
                const spotsLeft = Math.max(0, s.max_players - s.confirmed_count);
                const fillPct = Math.min(
                  100,
                  Math.round((s.confirmed_count / Math.max(1, s.max_players)) * 100)
                );
                return (
                  <Link
                    key={s.id}
                    href={`/sessions/${s.id}`}
                    className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-3.5 hover:border-court/55 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                            full
                              ? "bg-trophy-soft text-trophy"
                              : spotsLeft === 1
                                ? "bg-smash-soft text-smash"
                                : "bg-court-soft text-court-strong"
                          }`}
                        >
                          {full
                            ? "Full · Waitlist"
                            : `${spotsLeft} ${spotsLeft === 1 ? "spot" : "spots"} left`}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-court-soft text-court-strong px-2 py-0.5 text-[10px] font-extrabold uppercase">
                            {getSportMeta(s.sport_id).name}
                          </span>
                          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold uppercase text-muted-foreground">
                            {isDoublesFormat(s.format_id) ? "2v2 Doubles" : "1v1 Singles"}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              s.match_type === "ranked"
                                ? "bg-smash-soft text-smash"
                                : "bg-surface-muted text-muted-foreground"
                            }`}
                          >
                            {s.match_type}
                          </span>
                        </div>
                      </div>
                      <h2 className="text-base font-extrabold leading-snug">{s.title}</h2>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
                        <span>{formatShortTime(s.starts_at)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {s.venue_name} · {s.playing_area}
                        </span>
                      </p>

                      {/* Mini Capacity Bar */}
                      <div className="pt-1">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${fillPct}%`,
                              background: full
                                ? "var(--trophy)"
                                : spotsLeft === 1
                                  ? "linear-gradient(90deg, var(--court), var(--smash))"
                                  : "var(--court)",
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                      <span className="font-bold tabular-nums">
                        {s.confirmed_count}/{s.max_players} in
                        {s.waitlist_count > 0 ? ` (+${s.waitlist_count} WL)` : ""}
                      </span>
                      {s.per_player_lkr > 0 ? (
                        <span className="inline-flex items-center gap-1 font-extrabold text-trophy tabular-nums">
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

      {/* TAB 2A: KNOCKOUT TOURNAMENTS */}
      {activeTab === "tournaments" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight">
              Colombo Knockout Tournaments ({tournaments.length})
            </h2>
            <Link
              href="/tournaments/new"
              className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Host Tournament</span>
            </Link>
          </div>
          <SportFilterBar activeTab="tournaments" activeSport={activeSport} />

          {tournaments.length === 0 ? (
            <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-3">
              <Trophy className="mx-auto h-7 w-7 text-trophy" aria-hidden="true" />
              <h3 className="text-sm font-bold">No knockout tournaments listed yet</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Host an Elo-seeded 4, 8, 16, or 32-draw single-elimination bracket with
                automatic top-seed byes and live match advancement.
              </p>
              <Link
                href="/tournaments/new"
                className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Host First Tournament</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {tournaments.map((t) => {
                const isDoubles = isDoublesFormat(t.format_id);
                const sportMeta = getSportMeta(t.sport_id);
                return (
                  <Link
                    key={t.id}
                    href={`/tournaments/${t.slug}`}
                    className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-3 hover:border-court/55 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                            t.status === "completed"
                              ? "bg-trophy-soft text-trophy"
                              : t.status === "in_progress"
                                ? "bg-volt text-volt-fg"
                                : "bg-court-soft text-court-strong"
                          }`}
                        >
                          {t.status === "in_progress"
                            ? "Live Bracket"
                            : t.status === "completed"
                              ? "Completed"
                              : "Open Draw"}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-court-soft text-court-strong px-2 py-0.5 text-[10px] font-extrabold uppercase">
                            {sportMeta.name}
                          </span>
                          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold uppercase text-muted-foreground">
                            {isDoubles ? "2v2 Doubles" : "1v1 Singles"} · {t.max_entrants}-Draw
                          </span>
                          {t.viewer_registered ? (
                            <span className="rounded-full bg-court text-court-fg px-2 py-0.5 text-[10px] font-extrabold uppercase">
                              Entered
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <h3 className="text-base font-extrabold leading-snug">{t.title}</h3>
                      {t.champion_name ? (
                        <p className="text-xs font-extrabold text-trophy flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Champion: {t.champion_name}</span>
                        </p>
                      ) : null}
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
                        <span>{formatShortTime(t.starts_at)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-court shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {t.venue_name} · {t.playing_area}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                      <span className="font-bold tabular-nums">
                        {t.entrant_count}/{t.max_entrants} {isDoubles ? "pairs" : "entrants"}
                      </span>
                      <span className="font-extrabold text-court-strong tabular-nums">
                        {t.entry_fee_lkr > 0
                          ? `LKR ${t.entry_fee_lkr.toLocaleString()} →`
                          : "Open Bracket →"}
                      </span>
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
            <h2 className="text-base font-bold tracking-tight">
              Colombo Badminton Squads ({squads.length})
            </h2>
            <Link
              href="/squads/new"
              className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create Squad</span>
            </Link>
          </div>

          {squads.length === 0 ? (
            <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-3">
              <Users className="mx-auto h-7 w-7 text-court" aria-hidden="true" />
              <h3 className="text-sm font-bold">No Colombo squads created yet</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Save your regular club crew (MBA, university, or weekly court group) to
                invite everyone in 1 tap and run a private Squad Elo Ladder.
              </p>
              <Link
                href="/squads/new"
                className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create First Squad</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {squads.map((g) => (
                <Link
                  key={g.id}
                  href={`/squads/${g.slug}`}
                  className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-3 hover:border-court/55 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold">{g.name}</h3>
                      {g.viewer_role ? (
                        <span className="rounded-full bg-volt px-2.5 py-0.5 text-[11px] font-extrabold text-volt-fg capitalize">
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
                  <div className="pt-2.5 border-t border-border flex items-center justify-between text-xs">
                    <span className="font-bold tabular-nums">
                      {g.member_count} {g.member_count === 1 ? "member" : "members"}
                    </span>
                    <span className="font-extrabold text-court-strong">Open Squad →</span>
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
            <div className="rally-card rounded-2xl border-dashed p-8 text-center space-y-3">
              <Swords className="mx-auto h-7 w-7 text-smash" aria-hidden="true" />
              <h2 className="text-sm font-bold">No open 1v1 requests right now</h2>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Publish an open singles match with your preferred Colombo court and time
                so any compatible player can accept it.
              </p>
              <Link
                href="/challenges/new?mode=open"
                className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                Post Open Match
              </Link>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {openMatches.map((m) => (
                <article
                  key={m.id}
                  className="rally-card rounded-2xl p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/players/${m.challenger_slug}`}
                        className="text-sm font-extrabold hover:text-court-strong"
                      >
                        {m.challenger_name}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums capitalize ${
                          m.match_type === "ranked"
                            ? "bg-smash-soft text-smash"
                            : "bg-court-soft text-court-strong"
                        }`}
                      >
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
                      <p className="text-xs italic text-foreground/80">
                        &ldquo;{m.message}&rdquo;
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-2.5 border-t border-border">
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight">
              Curated Colombo Multi-Sport Venues ({venueData.total})
            </h2>
            <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
              {venueData.cached ? "Served from Redis Cache" : "Served from Postgres"}
            </span>
          </div>
          <SportFilterBar activeTab="venues" activeSport={activeSport} />

          <div className="grid gap-3.5 sm:grid-cols-2">
            {venueData.venues.map((venue) => (
              <article
                key={venue.id}
                className="rally-card rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold leading-snug">{venue.name}</h3>
                    <span className="shrink-0 rounded-full bg-court-soft px-2.5 py-0.5 text-[11px] font-bold text-court-strong tabular-nums">
                      {venue.court_count} courts
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {(venue.sports ?? ["badminton"]).map((spId) => (
                      <span
                        key={spId}
                        className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold uppercase text-muted-foreground"
                      >
                        {getSportMeta(spId).name}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {venue.area} · {venue.city}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/80">
                    {venue.address}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border text-[11px] text-muted-foreground">
                  <span className="capitalize font-medium">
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
    <Suspense fallback={<DiscoverSkeleton />}>
      <DiscoverWorkspace searchParamsPromise={searchParams} />
    </Suspense>
  );
}
