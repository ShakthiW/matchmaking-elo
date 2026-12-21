"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check } from "lucide-react";
import { acceptQuickChallengeAction } from "@/lib/actions/quick";
import { emitToast } from "@/components/ui/toast-provider";

export function QuickAccept({ challengeId, code }: { challengeId: string; code: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function accept() {
    setError(null);
    startTransition(async () => {
      const res = await acceptQuickChallengeAction(challengeId, code);
      if (res.matchId) {
        emitToast({ title: "You're on!", description: "The match is set up and your chat is open." });
        router.push(`/matches/${res.matchId}`);
      } else {
        setError(res.error ?? "Couldn't accept the challenge.");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={accept}
        disabled={pending}
        className="btn-tactile-court inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-extrabold disabled:opacity-60"
      >
        <Check className="h-4.5 w-4.5" aria-hidden="true" />
        {pending ? "Accepting…" : "Accept challenge"}
      </button>
      {error ? (
        <p role="alert" className="flex items-center justify-center gap-2 text-sm font-semibold text-smash">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
