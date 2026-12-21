"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, QrCode } from "lucide-react";
import { createQuickChallengeAction } from "@/lib/actions/quick";
import { SPORTS_LIST, type SportId } from "@/lib/sports";

type When = "now" | "later";

export function QuickChallengeForm({
  defaultSport,
  preferredSports,
}: {
  defaultSport: SportId;
  preferredSports: SportId[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [sport, setSport] = useState<SportId>(defaultSport);
  const [rated, setRated] = useState(true);
  const [when, setWhen] = useState<When>("now");
  const [startsAt, setStartsAt] = useState("");
  const [venue, setVenue] = useState("");
  const [message, setMessage] = useState("");

  // The player's own sports first, then the rest.
  const sports = [
    ...SPORTS_LIST.filter((s) => preferredSports.includes(s.id)),
    ...SPORTS_LIST.filter((s) => !preferredSports.includes(s.id)),
  ];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (when === "later" && !startsAt) {
      setError("Pick when you'll play.");
      return;
    }
    startTransition(async () => {
      const res = await createQuickChallengeAction({
        sportId: sport,
        rated,
        // datetime-local has no zone: the browser reads it as local time.
        startsAt: when === "later" ? new Date(startsAt).toISOString() : "",
        venueName: venue,
        message,
      });
      if (res.code) router.push(`/c/${res.code}`);
      else setError(res.error ?? "Couldn't create the challenge.");
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset className="space-y-2">
        <legend className="text-sm font-bold">Sport</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {sports.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={sport === s.id}
              onClick={() => setSport(s.id)}
              className={`rounded-xl border px-3 py-3 text-sm font-bold transition-colors ${
                sport === s.id
                  ? "border-court bg-court-soft text-court-strong"
                  : "border-border hover:bg-surface-muted"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Singles, with the sport&apos;s standard scoring.</p>
      </fieldset>

      <div className="flex items-start justify-between gap-4 rounded-2xl border border-border p-4">
        <div>
          <p id="rated-label" className="text-sm font-bold">
            {rated ? "Rated match" : "Casual match"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {rated
              ? "The result counts toward both players' ratings once you both confirm the score."
              : "Just for fun. Ratings don't change."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={rated}
          aria-labelledby="rated-label"
          onClick={() => setRated((r) => !r)}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            rated ? "bg-court" : "bg-border"
          }`}
        >
          <span
            className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              rated ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-bold">When</legend>
        <div className="flex gap-2">
          {(["now", "later"] as const).map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={when === w}
              onClick={() => setWhen(w)}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                when === w ? "border-court bg-court-soft text-court-strong" : "border-border hover:bg-surface-muted"
              }`}
            >
              {w === "now" ? "Now" : "Later"}
            </button>
          ))}
        </div>
        {when === "later" ? (
          <input
            type="datetime-local"
            aria-label="Start time"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
          />
        ) : null}
      </fieldset>

      <div className="space-y-2">
        <label htmlFor="qc-venue" className="text-sm font-bold">
          Where <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="qc-venue"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          maxLength={120}
          placeholder="e.g. Court 2, Sugathadasa"
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="qc-message" className="text-sm font-bold">
          Note <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="qc-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={300}
          placeholder="Best of three?"
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
        />
      </div>

      {error ? (
        <p role="alert" className="flex items-center gap-2 text-sm font-semibold text-smash">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="btn-tactile-court inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-extrabold disabled:opacity-60"
      >
        <QrCode className="h-4.5 w-4.5" aria-hidden="true" />
        {pending ? "Creating…" : "Create QR code"}
      </button>
    </form>
  );
}
