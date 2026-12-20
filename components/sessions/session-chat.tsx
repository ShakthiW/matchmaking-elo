"use client";

import { useState, useTransition } from "react";
import { Repeat } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import { spawnNextSessionAction } from "@/lib/actions/groups";

export function SpawnNextSessionButton({
  sessionId,
  recurrenceRule,
}: {
  sessionId: string;
  recurrenceRule: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!recurrenceRule || recurrenceRule === "none") return null;

  function run() {
    startTransition(async () => {
      const res = await spawnNextSessionAction(sessionId);
      if (res?.error) {
        setError(res.error);
        emitToast({
          title: "Could not schedule next session",
          description: res.error,
          tone: "error",
        });
      }
    });
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={pending}
        onClick={run}
        className="inline-flex items-center gap-1.5 rounded-xl border border-volt/50 bg-white/10 px-3.5 py-2 text-xs font-extrabold text-volt hover:bg-volt hover:text-volt-fg transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {pending ? "Scheduling..." : `Spawn Next (${recurrenceRule})`}
        </span>
      </button>
      {error ? <p className="text-xs text-smash">{error}</p> : null}
    </div>
  );
}
