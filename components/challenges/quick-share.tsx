"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, MessageCircle, Share2, X } from "lucide-react";
import { cancelChallengeAction } from "@/lib/actions/matchmaking";
import { quickChallengeStatusAction } from "@/lib/actions/quick";
import { emitToast } from "@/components/ui/toast-provider";

const CHECK_EVERY_MS = 3000;

/**
 * The challenger's screen: a QR code to show across the net, plus the same
 * link to share. Moves to the match as soon as the other player accepts.
 */
export function QuickShare({
  code,
  url,
  qrDataUrl,
  challengeId,
  shareText,
}: {
  code: string;
  url: string;
  qrDataUrl: string;
  challengeId: string;
  shareText: string;
}) {
  const router = useRouter();
  const [cancelling, startCancel] = useTransition();
  const [ended, setEnded] = useState<string | null>(null);

  useEffect(() => {
    let stopped = false;
    const id = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      const s = await quickChallengeStatusAction(code);
      if (stopped || !s) return;
      if (s.status === "accepted" && s.matchId) {
        stopped = true;
        clearInterval(id);
        emitToast({ title: "Challenge accepted", description: "Your match is set up. Have a good game!" });
        router.push(`/matches/${s.matchId}`);
      } else if (s.status === "expired" || s.status === "cancelled") {
        stopped = true;
        clearInterval(id);
        setEnded(s.status);
      }
    }, CHECK_EVERY_MS);
    return () => {
      stopped = true;
      clearInterval(id);
    };
  }, [code, router]);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Fiero challenge", text: shareText, url });
        return;
      } catch {
        // Dismissed, or not allowed here: fall back to copying.
      }
    }
    await copy();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      emitToast({ title: "Link copied", tone: "info" });
    } catch {
      emitToast({ title: "Couldn't copy", description: url, tone: "error" });
    }
  }

  function cancel() {
    startCancel(async () => {
      await cancelChallengeAction(challengeId);
      router.push("/matches");
    });
  }

  if (ended) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-sm font-bold">
          {ended === "expired" ? "This challenge has expired." : "This challenge was cancelled."}
        </p>
        <Link href="/challenges/quick" className="btn-tactile-court inline-block rounded-xl px-5 py-2.5 text-sm font-extrabold">
          Make a new one
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="mx-auto w-full max-w-[300px] rounded-3xl bg-white p-4 shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data URL, nothing to optimise */}
        <img src={qrDataUrl} alt="QR code for this challenge" className="block h-auto w-full" />
      </div>

      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-muted-foreground" aria-live="polite">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-court opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-court" />
        </span>
        Waiting for them to scan and accept
      </p>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={share}
          className="btn-tactile-court inline-flex flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-xs font-extrabold"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-col items-center gap-1 rounded-xl border border-border px-2 py-2.5 text-xs font-bold hover:bg-surface-muted"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex flex-col items-center gap-1 rounded-xl border border-border px-2 py-2.5 text-xs font-bold hover:bg-surface-muted"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy link
        </button>
      </div>

      <p className="break-all text-center font-mono text-[11px] text-muted-foreground">{url}</p>

      <button
        type="button"
        onClick={cancel}
        disabled={cancelling}
        className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-smash disabled:opacity-60"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
        {cancelling ? "Cancelling…" : "Cancel challenge"}
      </button>
    </div>
  );
}
