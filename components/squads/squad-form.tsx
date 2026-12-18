"use client";

import { useActionState } from "react";
import { AlertCircle, Users } from "lucide-react";
import { createGroupAction } from "@/lib/actions/groups";
import type { ActionState } from "@/lib/actions/identity";
import type { PlayingArea } from "@/lib/auth/session";

const initialState: ActionState = {};

export function SquadForm({ areas }: { areas: PlayingArea[] }) {
  const [state, formAction, pending] = useActionState(
    createGroupAction,
    initialState
  );

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="sq-name" className="block text-xs font-medium">
          Squad / Club Name
        </label>
        <input
          id="sq-name"
          name="name"
          type="text"
          required
          minLength={3}
          maxLength={80}
          placeholder="e.g., MBA Thursday Smashers"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sq-area" className="block text-xs font-medium">
            Primary Colombo Playing Area
          </label>
          <select
            id="sq-area"
            name="playing_area"
            required
            defaultValue={areas[3]?.code ?? "colombo-07"}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            {areas.map((a) => (
              <option key={a.code} value={a.code}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sq-vis" className="block text-xs font-medium">
            Visibility
          </label>
          <select
            id="sq-vis"
            name="is_public"
            defaultValue="true"
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-court"
          >
            <option value="true">Public (Colombo players can join)</option>
            <option value="false">Private (Invite link only)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="sq-desc" className="block text-xs font-medium">
          Description <span className="text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="sq-desc"
          name="description"
          rows={3}
          maxLength={400}
          placeholder="e.g., Weekly 3×15 singles ladder every Thursday at MBA Colombo 07. 1,100–1,400 Elo welcome."
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-court"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-court px-5 py-3 text-sm font-semibold text-white hover:bg-court-strong transition-colors disabled:opacity-60"
      >
        <Users className="h-4 w-4" aria-hidden="true" />
        <span>{pending ? "Creating squad..." : "Create Colombo Squad"}</span>
      </button>
    </form>
  );
}

