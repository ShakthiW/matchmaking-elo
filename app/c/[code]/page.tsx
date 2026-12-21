import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { CalendarClock, MapPin, Swords } from "lucide-react";
import { QuickAccept } from "@/components/challenges/quick-accept";
import { QuickShare } from "@/components/challenges/quick-share";
import { BrandMark } from "@/components/ui/brand-mark";
import { getQuickChallenge, type QuickChallenge } from "@/lib/api/quick";
import { appOrigin } from "@/lib/app-url";
import { estimateStakes } from "@/lib/rating-stakes";
import { getSportMeta } from "@/lib/sports";

type Params = Promise<{ code: string }>;

function headline(c: QuickChallenge) {
  return `${c.challenger_name} challenges you to ${getSportMeta(c.sport_id).name.toLowerCase()}`;
}

function kindLabel(c: QuickChallenge) {
  return `${c.match_type === "ranked" ? "Rated" : "Casual"} ${getSportMeta(c.sport_id).name.toLowerCase()} singles`;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { code } = await params;
  const c = await getQuickChallenge(code, { asViewer: false }).catch(() => null);
  if (!c) return { title: "Challenge", robots: { index: false } };
  const title = headline(c);
  const description = `${kindLabel(c)} on Fiero. ${c.challenger_name} is rated ${c.challenger_rating.toLocaleString()}. Tap to accept.`;
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, type: "website", siteName: "Fiero" },
    twitter: { card: "summary_large_image", title, description },
  };
}

function formatStart(iso: string) {
  return new Intl.DateTimeFormat("en-LK", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  }).format(new Date(iso));
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <Link href="/" className="mx-auto flex w-fit items-center gap-2" aria-label="Fiero">
        <BrandMark size="md" />
        <span className="text-sm font-black italic uppercase tracking-wide">Fiero</span>
      </Link>
      <div className="rally-card overflow-hidden rounded-3xl">{children}</div>
    </div>
  );
}

function ChallengeSummary({ c }: { c: QuickChallenge }) {
  return (
    <div className="rally-hero space-y-3 p-6 text-hero-fg">
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-volt">{kindLabel(c)}</p>
      <h1 className="text-2xl font-black leading-tight tracking-tight">{headline(c)}</h1>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg font-black">
          {c.challenger_name.slice(0, 1).toUpperCase()}
        </span>
        <div className="text-sm">
          <p className="font-bold">{c.challenger_name}</p>
          <p className="text-hero-muted tabular-nums">
            {c.challenger_rating.toLocaleString()} rating
            {c.challenger_rated_matches < 10 ? " · new" : ""}
          </p>
        </div>
      </div>
      <ul className="space-y-1.5 pt-1 text-sm text-hero-muted">
        <li className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 shrink-0 text-volt" aria-hidden="true" />
          {formatStart(c.proposed_at)}
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-volt" aria-hidden="true" />
          {c.venue_name}
        </li>
      </ul>
      {c.message ? <p className="text-sm italic text-hero-fg/90">&ldquo;{c.message}&rdquo;</p> : null}
    </div>
  );
}

function Closed({ title, body, cta }: { title: string; body: string; cta?: { href: string; label: string } }) {
  return (
    <div className="space-y-3 p-6 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm text-muted-foreground">{body}</p>
      {cta ? (
        <Link href={cta.href} className="btn-tactile-court inline-block rounded-xl px-5 py-2.5 text-sm font-extrabold">
          {cta.label}
        </Link>
      ) : null}
    </div>
  );
}

async function ChallengeContent({ params }: { params: Params }) {
  const { code } = await params;
  const c = await getQuickChallenge(code);

  if (!c) {
    return (
      <Shell>
        <Closed
          title="We couldn't find this challenge"
          body="Check the link, or ask the other player to show their QR code again."
          cta={{ href: "/app", label: "Open Fiero" }}
        />
      </Shell>
    );
  }

  // Both players go straight to the match once it's on.
  if (c.match_id) redirect(`/matches/${c.match_id}`);

  const open = c.status === "proposed" || c.status === "countered";
  const path = `/c/${c.code}`;

  if (c.viewer === "challenger") {
    if (!open) {
      return (
        <Shell>
          <Closed
            title={c.status === "expired" ? "This challenge has expired" : "This challenge is closed"}
            body="Make a new one whenever you're ready."
            cta={{ href: "/challenges/quick", label: "New quick challenge" }}
          />
        </Shell>
      );
    }
    const url = `${await appOrigin()}${path}`;
    const svg = await QRCode.toString(url, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#061116", light: "#ffffff" },
    });
    return (
      <Shell>
        <div className="space-y-1 border-b border-border p-5 text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-court-strong">{kindLabel(c)}</p>
          <h1 className="text-xl font-black tracking-tight">Show this to your opponent</h1>
          <p className="text-sm text-muted-foreground">They scan it with their phone camera, or you send the link.</p>
        </div>
        <div className="p-5">
          <QuickShare
            code={c.code}
            url={url}
            qrDataUrl={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
            challengeId={c.id}
            shareText={`${c.challenger_name} challenges you to ${getSportMeta(c.sport_id).name.toLowerCase()} on Fiero.`}
          />
        </div>
      </Shell>
    );
  }

  if (!open) {
    const closed =
      c.status === "accepted"
        ? { title: "Someone already accepted", body: "This challenge has been taken. Ask for a new QR code." }
        : c.status === "expired"
          ? { title: "This challenge has expired", body: "Ask the other player for a new QR code." }
          : { title: "This challenge was cancelled", body: "Ask the other player for a new QR code." };
    return (
      <Shell>
        <ChallengeSummary c={c} />
        <Closed {...closed} cta={{ href: c.viewer === "guest" ? "/" : "/app", label: "Open Fiero" }} />
      </Shell>
    );
  }

  if (c.viewer === "guest") {
    return (
      <Shell>
        <ChallengeSummary c={c} />
        <div className="space-y-3 p-6">
          <p className="text-center text-sm text-muted-foreground">
            Fiero keeps score and gives you a rating in badminton, padel, pickleball and tennis. It&apos;s free.
          </p>
          <Link
            href={`/register?next=${encodeURIComponent(path)}`}
            className="btn-tactile-court flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-extrabold"
          >
            <Swords className="h-4.5 w-4.5" aria-hidden="true" />
            Create a free account to accept
          </Link>
          <Link
            href={`/login?next=${encodeURIComponent(path)}`}
            className="flex w-full items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-bold hover:bg-surface-muted"
          >
            I already have an account
          </Link>
        </div>
      </Shell>
    );
  }

  const stakes =
    c.match_type === "ranked" && c.viewer_rating !== undefined
      ? estimateStakes(c.viewer_rating, c.viewer_rated_matches ?? 0, c.challenger_rating, c.challenger_rated_matches)
      : null;

  return (
    <Shell>
      <ChallengeSummary c={c} />
      <div className="space-y-4 p-6">
        {stakes ? (
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-court-soft p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-court-strong">If you win</p>
              <p className="text-xl font-black tabular-nums text-court-strong">about +{stakes.win}</p>
            </div>
            <div className="rounded-xl bg-smash-soft p-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-smash">If you lose</p>
              <p className="text-xl font-black tabular-nums text-smash">about −{stakes.lose}</p>
            </div>
          </div>
        ) : c.match_type === "casual" ? (
          <p className="text-center text-sm text-muted-foreground">Casual match: ratings don&apos;t change.</p>
        ) : null}
        <QuickAccept challengeId={c.id} code={c.code} />
        <p className="text-center text-xs text-muted-foreground">
          Accepting sets up the match and opens a chat with {c.challenger_name}.
        </p>
      </div>
    </Shell>
  );
}

export default function QuickChallengeLinkPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="skeleton-box mx-auto h-[28rem] w-full max-w-md rounded-3xl" />}>
      <ChallengeContent params={params} />
    </Suspense>
  );
}
