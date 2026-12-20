"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown, Plus } from "lucide-react";
import {
  setActiveSportAction,
  updatePreferredSportsAction,
} from "@/lib/actions/identity";
import {
  SPORTS_LIST,
  formatIdFor,
  getSportMeta,
  normalizeSportId,
  type SportId,
} from "@/lib/sports";

export function SportSwitcher({
  initialActiveSport = "badminton",
  initialPreferredSports = ["badminton"],
  compact = false,
}: {
  initialActiveSport?: string;
  initialPreferredSports?: string[];
  compact?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const urlSportRaw = searchParams.get("sport");
  const resolvedInitial = normalizeSportId(urlSportRaw ?? initialActiveSport);

  const [open, setOpen] = useState(false);
  const [selectedSport, setSelectedSport] = useState<SportId>(resolvedInitial);
  const [mySports, setMySports] = useState<SportId[]>(() => {
    const cleaned = Array.from(
      new Set(initialPreferredSports.map((s) => normalizeSportId(s)))
    );
    return cleaned.length > 0 ? cleaned : ["badminton"];
  });
  const [pending, startTransition] = useTransition();

  // Derive active sport cleanly from URL ?sport= when present, else local/server state
  const activeSport: SportId =
    urlSportRaw && urlSportRaw !== "all"
      ? normalizeSportId(urlSportRaw)
      : selectedSport;

  // Close on outside pointer click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const activeMeta = getSportMeta(activeSport);
  const addableSports = SPORTS_LIST.filter((s) => !mySports.includes(s.id));

  function navigateForSport(nextSport: SportId) {
    const meta = getSportMeta(nextSport);
    const params = new URLSearchParams(searchParams.toString());

    if (pathname === "/ranks") {
      const currentFormat = params.get("format") ?? "";
      const keepDoubles = currentFormat.includes("doubles");
      params.set("sport", nextSport);
      params.set(
        "format",
        formatIdFor(nextSport, keepDoubles ? "doubles" : meta.defaultFormat)
      );
      router.push(`/ranks?${params.toString()}`);
      return;
    }

    if (pathname === "/discover") {
      const tab = params.get("tab") ?? "players";
      params.set("tab", tab);
      params.set("sport", nextSport);
      router.push(`/discover?${params.toString()}`);
      return;
    }

    if (pathname === "/profile") {
      params.set("sport", nextSport);
      params.set("format", formatIdFor(nextSport, meta.defaultFormat));
      router.push(`/profile?${params.toString()}`);
      return;
    }

    if (pathname === "/app") {
      router.push(`/app?sport=${nextSport}`);
      return;
    }

    router.refresh();
  }

  function handleSelectSport(sportId: SportId) {
    setSelectedSport(sportId);
    setOpen(false);
    startTransition(async () => {
      await setActiveSportAction(sportId);
      navigateForSport(sportId);
    });
  }

  function handleQuickAddSport(sportId: SportId) {
    const nextList = Array.from(new Set([...mySports, sportId]));
    setMySports(nextList);
    setSelectedSport(sportId);
    setOpen(false);
    startTransition(async () => {
      await updatePreferredSportsAction(nextList, sportId);
      navigateForSport(sportId);
    });
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        disabled={pending}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1 rounded-full bg-volt text-volt-fg font-extrabold uppercase tracking-wider hover:brightness-105 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court ${
          compact
            ? "px-2.5 py-1 text-[11px]"
            : "mt-0.5 px-2.5 py-0.5 text-[10px]"
        }`}
      >
        <span>
          {activeMeta.name} · S1
        </span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label="Switch or add sports"
          className={`absolute z-50 mt-2 w-56 rounded-2xl border border-border bg-surface p-2 text-foreground shadow-xl space-y-2 ${
            compact ? "right-0" : "left-0"
          }`}
        >
          <div className="space-y-0.5">
            <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
              My Sports
            </p>
            {mySports.map((sportId) => {
              const s = getSportMeta(sportId);
              const isSelected = sportId === activeSport;
              return (
                <button
                  key={sportId}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectSport(sportId)}
                  className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-court-soft text-court-strong"
                      : "hover:bg-surface-muted text-foreground"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block leading-tight">{s.name}</span>
                    <span className="block text-[10px] font-medium text-muted-foreground">
                      {s.defaultFormat === "doubles" ? "2v2 / 1v1 ratings" : "1v1 / 2v2 ratings"}
                    </span>
                  </span>
                  {isSelected ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-court-strong" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {addableSports.length > 0 ? (
            <div className="border-t border-border pt-2 space-y-0.5">
              <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                Quick Add Sport
              </p>
              {addableSports.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleQuickAddSport(s.id)}
                  className="w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors cursor-pointer"
                >
                  <span>{s.name}</span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-court-soft px-2 py-0.5 text-[10px] font-extrabold text-court-strong">
                    <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>Add</span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
