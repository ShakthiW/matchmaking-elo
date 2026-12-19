"use client";

import { useActionState, useEffect, useState } from "react";
import { Check, Copy, Lock, Save } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import {
  updateProfileSettingsAction,
  type ActionState,
} from "@/lib/actions/identity";
import { SPORTS_LIST } from "@/lib/sports";

const initialState: ActionState = {};

export function ProfileSettingsForm({
  slug,
  bio,
  visibility,
  matchTypePref,
  defaultSport = "badminton",
  showCasualHistory,
}: {
  slug: string;
  bio: string;
  visibility: string;
  matchTypePref: string;
  defaultSport?: string;
  showCasualHistory: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileSettingsAction,
    initialState
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (state.success) {
      emitToast({ title: "Profile settings saved!", tone: "success" });
    } else if (state.error) {
      emitToast({ title: "Save failed", description: state.error, tone: "error" });
    }
  }, [state]);

  async function copyProfileLink() {
    try {
      const url = `${window.location.origin}/players/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      emitToast({
        title: "Player card link copied!",
        description: "Share on WhatsApp so opponents can challenge you directly.",
        tone: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-court" aria-hidden="true" />
          <h2 className="text-sm font-semibold">Privacy &amp; Match Preferences</h2>
        </div>

        <button
          type="button"
          onClick={copyProfileLink}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs font-medium hover:bg-border/50 transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-court" aria-hidden="true" />
              <span>Link copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share profile link</span>
            </>
          )}
        </button>
      </div>

      <form action={formAction} className="space-y-4">
        {state.error ? (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="rounded-lg bg-court-soft px-3 py-2 text-xs text-court-strong">
            {state.success}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="pref-visibility" className="block text-xs font-medium">
              Profile visibility
            </label>
            <select
              id="pref-visibility"
              name="profile_visibility"
              defaultValue={visibility}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-court"
            >
              <option value="public">Public (anyone with link)</option>
              <option value="players_only">Signed-in players only</option>
              <option value="private">Private (hidden from others)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pref-match" className="block text-xs font-medium">
              Match preference
            </label>
            <select
              id="pref-match"
              name="match_type_pref"
              defaultValue={matchTypePref}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-court"
            >
              <option value="both">Ranked &amp; Casual</option>
              <option value="ranked">Ranked Only</option>
              <option value="casual">Casual Practice Only</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pref-default-sport" className="block text-xs font-medium">
            Default Sport <span className="text-muted-foreground">(when opening Fiero fresh)</span>
          </label>
          <select
            id="pref-default-sport"
            name="default_sport"
            defaultValue={defaultSport}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-court"
          >
            {SPORTS_LIST.map((sp) => (
              <option key={sp.id} value={sp.id}>
                {sp.name}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-muted-foreground">
            Selected automatically when you open Fiero fresh or sign in. Switching sports
            during a session stays locked while you navigate.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pref-bio" className="block text-xs font-medium">
            Bio / Playing note
          </label>
          <input
            id="pref-bio"
            name="bio"
            type="text"
            maxLength={240}
            defaultValue={bio}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-court"
          />
        </div>

        <label htmlFor="pref-show-casual" className="flex items-center gap-2.5 text-xs cursor-pointer">
          <input
            id="pref-show-casual"
            type="checkbox"
            name="show_casual_history"
            defaultChecked={showCasualHistory}
            className="h-4 w-4 rounded border-border accent-court"
          />
          <span>Show casual practice sessions in my public match history</span>
        </label>

        <button
          type="submit"
          disabled={pending}
          className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{pending ? "Saving..." : "Save settings"}</span>
        </button>
      </form>
    </div>
  );
}

