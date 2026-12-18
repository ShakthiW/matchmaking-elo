"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type { PlayingArea } from "@/lib/auth/session";

export function PlayerFilterBar({
  areas,
  initialQuery,
  initialArea,
  initialExperience,
}: {
  areas: PlayingArea[];
  initialQuery: string;
  initialArea: string;
  initialExperience: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(initialQuery);
  const [area, setArea] = useState(initialArea);
  const [experience, setExperience] = useState(initialExperience);
  const isFirstRender = useRef(true);

  function pushFilters(nextQ: string, nextArea: string, nextExp: string) {
    const qs = new URLSearchParams({ tab: "players" });
    if (nextQ.trim()) qs.set("q", nextQ.trim());
    if (nextArea) qs.set("area", nextArea);
    if (nextExp) qs.set("experience", nextExp);
    startTransition(() => {
      router.replace(`/discover?${qs.toString()}`, { scroll: false });
    });
  }

  // Debounce search text auto-apply
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      pushFilters(q, area, experience);
    }, 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const hasFilters = Boolean(q.trim() || area || experience);
  const areaLabel = areas.find((a) => a.code === area)?.name;

  return (
    <div className="rally-card rounded-2xl p-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="discover-search"
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search player name or city..."
            aria-label="Search players"
            className="w-full rounded-xl border border-border bg-background pl-8 pr-3 py-2 text-xs outline-none focus:border-court"
          />
        </div>

        <select
          id="discover-area"
          name="area"
          value={area}
          onChange={(e) => {
            const val = e.target.value;
            setArea(val);
            pushFilters(q, val, experience);
          }}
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
          id="discover-experience"
          name="experience"
          value={experience}
          onChange={(e) => {
            const val = e.target.value;
            setExperience(val);
            pushFilters(q, area, val);
          }}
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
      </div>

      {hasFilters || pending ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            {q.trim() ? (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  pushFilters("", area, experience);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-court-soft px-2.5 py-0.5 font-bold text-court-strong cursor-pointer"
              >
                <span>&ldquo;{q.trim()}&rdquo;</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {areaLabel ? (
              <button
                type="button"
                onClick={() => {
                  setArea("");
                  pushFilters(q, "", experience);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-court-soft px-2.5 py-0.5 font-bold text-court-strong cursor-pointer"
              >
                <span>{areaLabel}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {experience ? (
              <button
                type="button"
                onClick={() => {
                  setExperience("");
                  pushFilters(q, area, "");
                }}
                className="inline-flex items-center gap-1 rounded-full bg-court-soft px-2.5 py-0.5 font-bold text-court-strong capitalize cursor-pointer"
              >
                <span>{experience}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : null}
            {pending ? (
              <span className="text-muted-foreground">Updating results...</span>
            ) : null}
          </div>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setArea("");
                setExperience("");
                pushFilters("", "", "");
              }}
              className="font-bold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Clear all
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

