import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  Calendar,
  Crown,
  MapPin,
  Scale,
  Trophy,
  Users,
} from "lucide-react";
import { BracketTree } from "@/components/tournaments/bracket-tree";
import { TournamentHeroControls } from "@/components/tournaments/tournament-actions";
import { SessionDetailSkeleton } from "@/components/ui/skeletons";
import { discoverPlayers } from "@/lib/api/matchmaking";
import { getTournamentDetail } from "@/lib/api/tournaments";
import { requireSession } from "@/lib/auth/session";
import { formatScoringLabel, getSportMeta, isDoublesFormat } from "@/lib/sports";

export const metadata: Metadata = {
  title: "Knockout Tournament",
};

function formatSLTime(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

async function TournamentDetailView({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const [, { id }] = await Promise.all([requireSession(), paramsPromise]);
  const detail = await getTournamentDetail(id);

  if (!detail) {
    return (
      <div className="rally-card rounded-2xl p-10 text-center space-y-3">
        <Trophy className="mx-auto h-8 w-8 text-trophy" aria-hidden="true" />
        <h1 className="text-lg font-bold">Tournament not found</h1>
        <Link
          href="/discover?tab=tournaments"
          className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold"
        >
          Browse Tournaments
        </Link>
      </div>
    );
  }

  const { tournament: t, entrants, rounds, champion, viewer } = detail;
  const sportMeta = getSportMeta(t.sport_id);
  const isDoubles = isDoublesFormat(t.format_id);
  const isFull = entrants.length >= t.max_entrants;
  const fillPct = Math.min(
    100,
    Math.round((entrants.length / Math.max(1, t.max_entrants)) * 100)
  );

  // For Doubles tournaments with open registration, load eligible Colombo players as partner candidates
  let partnerCandidates: Array<{
    user_id: string;
    display_name: string;
    current_rating: number;
  }> = [];
  if (isDoubles && t.status === "registration_open" && !viewer.is_registered) {
    const players = await discoverPlayers({});
    const taken = new Set<string>();
    for (const e of entrants) {
      taken.add(e.player1_id);
      if (e.player2_id) taken.add(e.player2_id);
    }
    partnerCandidates = players
      .filter((p) => !taken.has(p.user_id))
      .map((p) => ({
        user_id: p.user_id,
        display_name: p.display_name,
        current_rating: p.current_rating,
      }));
  }

  const statusBadge =
    t.status === "completed"
      ? { label: "Completed", cls: "bg-trophy text-[#141004]" }
      : t.status === "in_progress"
        ? { label: "Live Bracket", cls: "bg-volt text-volt-fg" }
        : t.status === "cancelled"
          ? { label: "Cancelled", cls: "bg-smash text-smash-fg" }
          : isFull
            ? { label: "Draw Full", cls: "bg-trophy text-[#141004]" }
            : { label: "Registration Open", cls: "bg-volt text-volt-fg" };

  return (
    <div className="space-y-6">
      <Link
        href="/discover?tab=tournaments"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Tournaments</span>
      </Link>

      {/* Floodlit Stadium Tournament Hero */}
      <section className="rally-hero rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${statusBadge.cls}`}
            >
              {statusBadge.label}
            </span>
            <span className="rounded-full bg-white/12 border border-white/20 px-2.5 py-0.5 text-[11px] font-extrabold text-hero-fg">
              {sportMeta.name}
            </span>
            <span className="rounded-full bg-white/12 border border-white/20 px-2.5 py-0.5 text-[11px] font-extrabold text-volt">
              {isDoubles ? "Doubles 2v2" : "Singles 1v1"} · {t.max_entrants}-Draw
            </span>
            <span className="rounded-full bg-white/12 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold capitalize text-hero-fg">
              {t.match_type}
            </span>
            {detail.group_name ? (
              <Link
                href={`/squads/${detail.group_slug || t.group_id}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-hero-fg hover:border-volt hover:text-volt"
              >
                <Users className="h-3 w-3 text-volt" aria-hidden="true" />
                <span>{detail.group_name}</span>
              </Link>
            ) : null}
            {t.min_elo || t.max_elo ? (
              <span className="rounded-full border border-volt/40 px-2.5 py-0.5 text-[11px] font-bold text-volt tabular-nums">
                Elo {t.min_elo ?? "Any"} – {t.max_elo ?? "Any"}
              </span>
            ) : null}
          </div>

          <span className="text-xs text-hero-muted">
            Organized by{" "}
            <Link
              href={`/players/${detail.organizer_slug || t.organizer_id}`}
              className="font-bold text-hero-fg hover:text-volt"
            >
              {detail.organizer_name}
            </Link>
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-hero-fg">
            {t.title}
          </h1>
          {t.description ? (
            <p className="mt-1.5 text-sm text-hero-muted">{t.description}</p>
          ) : null}
        </div>

        {champion ? (
          <div className="rounded-2xl border border-trophy/60 bg-trophy/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Crown className="h-5 w-5 text-trophy shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-trophy">
                  Tournament Champion
                </p>
                <p className="text-base font-black text-hero-fg">
                  {champion.entry_name}
                  {champion.seed_number ? (
                    <span className="ml-2 text-xs font-bold text-hero-muted">
                      (Seed #{champion.seed_number} · {champion.seed_rating} Elo)
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-trophy px-3 py-1 text-xs font-extrabold text-[#141004]">
              Winner
            </span>
          </div>
        ) : null}

        <div className="grid gap-2.5 sm:grid-cols-3 text-xs text-hero-muted">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-volt shrink-0" aria-hidden="true" />
            <span>{formatSLTime(t.starts_at)} (SLST)</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-volt shrink-0" aria-hidden="true" />
            <span className="truncate">
              {t.venue_name} · {t.playing_area}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-volt shrink-0" aria-hidden="true" />
            <span>{formatScoringLabel(t.scoring_profile_id)}</span>
          </p>
        </div>

        {t.entry_fee_lkr > 0 || t.prize_notes ? (
          <div className="flex flex-wrap gap-3 pt-1 text-xs text-hero-fg">
            {t.entry_fee_lkr > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 font-bold tabular-nums">
                <Banknote className="h-3.5 w-3.5 text-volt" aria-hidden="true" />
                <span>Entry: LKR {t.entry_fee_lkr.toLocaleString()}</span>
              </span>
            ) : null}
            {t.prize_notes ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 font-semibold">
                <Trophy className="h-3.5 w-3.5 text-trophy shrink-0" aria-hidden="true" />
                <span>{t.prize_notes}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Capacity Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold tabular-nums text-hero-fg">
              {entrants.length} / {t.max_entrants}{" "}
              {isDoubles ? "pairs" : "entrants"} registered
            </span>
            <span className="text-hero-muted">Single Elimination · Elo Seeded</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${fillPct}%`,
                background: isFull
                  ? "var(--trophy)"
                  : "linear-gradient(90deg, var(--volt) 0%, var(--court) 100%)",
              }}
            />
          </div>
        </div>

        <TournamentHeroControls
          tournamentId={t.id}
          slug={t.slug}
          formatId={t.format_id}
          status={t.status}
          isFull={isFull}
          entrantCount={entrants.length}
          isRegistered={viewer.is_registered}
          canManage={viewer.can_manage}
          isOrganizer={viewer.is_organizer}
          whatsappText={detail.whatsapp_share_text}
          partnerCandidates={partnerCandidates}
        />
      </section>

      {/* Interactive Single-Elimination Knockout Bracket */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-black tracking-tight flex items-center gap-2">
            <Trophy className="h-4.5 w-4.5 text-trophy" aria-hidden="true" />
            <span>Knockout Bracket</span>
          </h2>
          <span className="text-xs text-muted-foreground">
            Confirmed match scores auto-advance winners &amp; settle Elo
          </span>
        </div>

        <BracketTree
          tournamentId={t.id}
          slug={t.slug}
          rounds={rounds}
          canManage={viewer.can_manage}
        />
      </section>

      {/* Seeded Entrants Roster */}
      <section className="rally-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <Users className="h-4 w-4 text-court" aria-hidden="true" />
          <span>
            {t.status === "registration_open"
              ? `Registered ${isDoubles ? "Pairs" : "Players"} — Projected Elo Seeds (${entrants.length})`
              : `Official Elo Seeds (${entrants.length})`}
          </span>
        </h2>

        {entrants.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4">
            No entrants yet. Be the #1 seed in this Colombo knockout draw!
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {entrants.map((e, idx) => (
              <li
                key={e.id}
                className="py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-lg font-black tabular-nums ${
                      e.status === "champion"
                        ? "bg-trophy text-[#141004]"
                        : "bg-court-soft text-court-strong"
                    }`}
                  >
                    #{e.seed_number ?? idx + 1}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/players/${e.player1_slug || e.player1_id}`}
                      className="font-bold text-sm hover:text-court-strong truncate block"
                    >
                      {e.entry_name}
                    </Link>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      Seed Rating: {e.seed_rating} Elo
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                    e.status === "champion"
                      ? "bg-trophy text-[#141004]"
                      : e.status === "eliminated"
                        ? "bg-surface-muted text-muted-foreground line-through"
                        : "bg-court-soft text-court-strong"
                  }`}
                >
                  {e.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function TournamentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<SessionDetailSkeleton label="Loading knockout tournament" />}>
      <TournamentDetailView paramsPromise={params} />
    </Suspense>
  );
}

