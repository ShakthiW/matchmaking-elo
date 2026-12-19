"use client";

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  Sparkles,
  X,
} from "lucide-react";
import { TourScenarioPreview } from "./tour-animations";
import { FIERO_TOUR_STEPS } from "./tour-steps";

const TOUR_DONE_KEY = "fiero_tour_v1_done";

type TourContextValue = {
  isOpen: boolean;
  stepIndex: number;
  startTour: (fromStep?: number) => void;
  closeTour: (markDone?: boolean) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (idx: number) => void;
};

const TourContext = createContext<TourContextValue | null>(null);

export function useFieroTour(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) {
    throw new Error("useFieroTour must be used within TourProvider");
  }
  return ctx;
}

type SpotlightRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

function findVisibleTarget(tokens: string[]): HTMLElement | null {
  if (typeof document === "undefined") return null;
  for (const token of tokens) {
    const matches = document.querySelectorAll<HTMLElement>(`[data-tour="${token}"]`);
    for (const el of matches) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
  }
  return null;
}

function TourAutoTrigger({
  startTour,
}: {
  startTour: (fromStep?: number) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const welcomeFlag = searchParams.get("welcome");
  const tourFlag = searchParams.get("tour");
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (triggeredRef.current) return;
    if (tourFlag === "1") {
      triggeredRef.current = true;
      const timer = window.setTimeout(() => startTour(0), 350);
      return () => window.clearTimeout(timer);
    }
    if (pathname === "/discover" && welcomeFlag === "1") {
      try {
        if (window.localStorage.getItem(TOUR_DONE_KEY) === "1") return;
      } catch {
        // Ignore storage restrictions
      }
      triggeredRef.current = true;
      const timer = window.setTimeout(() => {
        startTour(0);
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [pathname, welcomeFlag, tourFlag, startTour]);

  return null;
}

function TourOverlay({
  isOpen,
  stepIndex,
  closeTour,
  nextStep,
  prevStep,
  goToStep,
}: {
  isOpen: boolean;
  stepIndex: number;
  closeTour: (markDone?: boolean) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (idx: number) => void;
}) {
  const maskId = useId();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  const step = FIERO_TOUR_STEPS[stepIndex] ?? FIERO_TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === FIERO_TOUR_STEPS.length - 1;

  // Show/hide native top-layer manual popover when tour opens/closes
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      try {
        if (typeof dialog.showPopover === "function" && !dialog.matches(":popover-open")) {
          dialog.showPopover();
        }
      } catch {
        // Fallback: fixed z-[80] container still renders cleanly
      }
      // Route focus inside the walkthrough card for keyboard & screen-reader users without shifting scroll
      const raf = window.requestAnimationFrame(() => {
        nextBtnRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(raf);
    } else {
      try {
        if (typeof dialog.hidePopover === "function" && dialog.matches(":popover-open")) {
          dialog.hidePopover();
        }
      } catch {
        // Ignore
      }
    }
  }, [isOpen]);

  // Keyboard navigation: Escape to close, ArrowRight/ArrowLeft to step
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTour(true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (isLast) closeTour(true);
        else nextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!isFirst) prevStep();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isFirst, isLast, closeTour, nextStep, prevStep]);

  // Measure & track the spotlighted element across resize/scroll
  useLayoutEffect(() => {
    if (!isOpen) return;

    const measure = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      const target = findVisibleTarget(step.targets);
      if (!target) {
        setSpotlight(null);
        return;
      }
      const rect = target.getBoundingClientRect();
      const pad = 6;
      setSpotlight({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      });
    };

    const target = findVisibleTarget(step.targets);
    if (target) {
      const rect = target.getBoundingClientRect();
      const outOfView = rect.top < 12 || rect.bottom > window.innerHeight - 12;
      if (outOfView) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "center",
        });
      }
    }

    measure();
    const raf = window.requestAnimationFrame(measure);
    const settleTimer = window.setTimeout(measure, 320);

    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true, capture: true });

    let ro: ResizeObserver | null = null;
    if (target && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(target);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      ro?.disconnect();
    };
  }, [isOpen, step]);

  if (!isOpen) return null;

  // Compute smart viewport-safe card placement without covering or clipping the spotlight
  const isMobile = viewport.width < 768;
  const margin = 12;
  const gap = 16;
  const defaultCardWidth = isMobile ? Math.min(viewport.width - margin * 2, 420) : 408;
  const estCardHeight = isMobile ? 430 : 460;

  let cardStyle: React.CSSProperties;

  if (isMobile) {
    const left = Math.max(margin, Math.round((viewport.width - defaultCardWidth) / 2));

    if (spotlight) {
      const spaceAbove = spotlight.top - margin;
      const spaceBelow = viewport.height - (spotlight.top + spotlight.height) - margin;
      const isBottomBar = spotlight.top > viewport.height - 110;

      if (isBottomBar) {
        // Highlighting a Mobile 5-Tab Bottom Bar icon: dock cleanly right above it
        const bottom = viewport.height - spotlight.top + 12;
        const maxHeight = Math.max(240, spotlight.top - margin * 2);
        cardStyle = {
          left,
          bottom,
          width: defaultCardWidth,
          maxHeight,
        };
      } else if (spaceBelow >= 445) {
        // Full room below the highlighted target with zero internal clipping
        const top = spotlight.top + spotlight.height + 12;
        cardStyle = {
          left,
          top,
          width: defaultCardWidth,
          maxHeight: Math.max(260, viewport.height - top - margin),
        };
      } else if (spaceAbove >= 445) {
        // Full room above the highlighted target with zero internal clipping
        const maxHeight = Math.max(260, spaceAbove - 12);
        const top = Math.max(margin, spotlight.top - Math.min(estCardHeight, maxHeight) - 12);
        cardStyle = {
          left,
          top,
          width: defaultCardWidth,
          maxHeight: Math.min(maxHeight, spotlight.top - top - 8),
        };
      } else {
        // Tall mid-viewport element (e.g. Home Elo Hero Card on mobile): dock cleanly at bottom with full unclipped visibility
        cardStyle = {
          left,
          bottom: margin,
          width: defaultCardWidth,
          maxHeight: viewport.height - margin * 2,
        };
      }
    } else {
      cardStyle = {
        left,
        bottom: margin,
        width: defaultCardWidth,
        maxHeight: viewport.height - margin * 2,
      };
    }
  } else {
    // Desktop: check Right -> Left -> Below -> Above -> Bottom-Right corner (never obscure target!)
    if (spotlight) {
      const spaceRight = viewport.width - (spotlight.left + spotlight.width) - margin;
      const spaceLeft = spotlight.left - margin;
      const spaceBelow = viewport.height - (spotlight.top + spotlight.height) - margin;
      const spaceAbove = spotlight.top - margin;

      if (spaceRight >= 340) {
        const width = Math.min(defaultCardWidth, spaceRight - gap);
        const left = spotlight.left + spotlight.width + gap;
        const top = Math.max(
          margin,
          Math.min(spotlight.top - 8, viewport.height - estCardHeight - margin)
        );
        cardStyle = {
          left,
          top,
          width,
          maxHeight: viewport.height - margin * 2,
        };
      } else if (spaceLeft >= 340) {
        const width = Math.min(defaultCardWidth, spaceLeft - gap);
        const left = Math.max(margin, spotlight.left - width - gap);
        const top = Math.max(
          margin,
          Math.min(spotlight.top - 8, viewport.height - estCardHeight - margin)
        );
        cardStyle = {
          left,
          top,
          width,
          maxHeight: viewport.height - margin * 2,
        };
      } else if (spaceBelow >= 340) {
        const top = spotlight.top + spotlight.height + gap;
        const left = Math.max(
          margin,
          Math.min(
            spotlight.left + spotlight.width / 2 - defaultCardWidth / 2,
            viewport.width - defaultCardWidth - margin
          )
        );
        cardStyle = {
          left,
          top,
          width: defaultCardWidth,
          maxHeight: viewport.height - top - margin,
        };
      } else if (spaceAbove >= 340) {
        const maxHeight = Math.min(estCardHeight, spaceAbove - gap);
        const top = Math.max(margin, spotlight.top - maxHeight - gap);
        const left = Math.max(
          margin,
          Math.min(
            spotlight.left + spotlight.width / 2 - defaultCardWidth / 2,
            viewport.width - defaultCardWidth - margin
          )
        );
        cardStyle = {
          left,
          top,
          width: defaultCardWidth,
          maxHeight,
        };
      } else {
        cardStyle = {
          right: margin + 4,
          bottom: margin + 4,
          width: defaultCardWidth,
          maxHeight: viewport.height - margin * 2,
        };
      }
    } else {
      cardStyle = {
        left: Math.round((viewport.width - defaultCardWidth) / 2),
        top: Math.max(margin, Math.round((viewport.height - estCardHeight) / 2)),
        width: defaultCardWidth,
        maxHeight: viewport.height - margin * 2,
      };
    }
  }

  return (
    <dialog
      ref={dialogRef}
      popover="manual"
      aria-labelledby={titleId}
      className="fiero-tour-popover fixed inset-0 z-[80] h-dvh w-screen max-h-none max-w-none"
    >
      {/* Full-viewport Spotlight SVG Mask */}
      <svg
        className="pointer-events-none fixed inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            {spotlight ? (
              <rect
                x={spotlight.left}
                y={spotlight.top}
                width={spotlight.width}
                height={spotlight.height}
                rx={14}
                ry={14}
                fill="black"
              />
            ) : null}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(6, 17, 22, 0.72)"
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Glowing Volt Spotlight Ring around Highlighted Element */}
      {spotlight ? (
        <div
          aria-hidden="true"
          className="fiero-spotlight-ring pointer-events-none fixed rounded-[14px] border-2 border-volt shadow-[0_0_0_4px_rgba(196,245,0,0.22),0_0_24px_rgba(196,245,0,0.35)]"
          style={{
            top: spotlight.top,
            left: spotlight.left,
            width: spotlight.width,
            height: spotlight.height,
          }}
        />
      ) : null}

      {/* Floating Guide Card */}
      <div
        style={cardStyle}
        className="fixed z-10 max-h-[calc(100dvh-24px)] overflow-y-auto rounded-3xl border border-court/40 bg-surface p-4 sm:p-5 text-foreground shadow-2xl space-y-3.5"
      >
        {/* Top Row: Eyebrow + Step Count + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-court-soft text-court-strong">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-court-strong truncate">
              {step.eyebrow}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums">
              {stepIndex + 1} / {FIERO_TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => closeTour(true)}
              aria-label="Close feature tour"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-muted/70 text-muted-foreground hover:text-foreground hover:border-court/40 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Animated Mini-Video Scenario Preview */}
        <TourScenarioPreview scene={step.scene} />

        {/* Copy & Key Takeaways */}
        <div className="space-y-2">
          <h2 id={titleId} className="text-base sm:text-lg font-black tracking-tight leading-snug">
            {step.title}
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {step.description}
          </p>

          <ul className="space-y-1 pt-0.5">
            {step.tips.map((tip) => (
              <li
                key={tip}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground/90"
              >
                <CheckCircle2
                  className="h-3.5 w-3.5 text-court shrink-0"
                  aria-hidden="true"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Progress Stepper Dots + Quick Jump Link */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Tour steps">
            {FIERO_TOUR_STEPS.map((s, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to step ${idx + 1}: ${s.title}`}
                  onClick={() => goToStep(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? "w-6 bg-court"
                      : idx < stepIndex
                        ? "w-2 bg-court/50 hover:bg-court/80"
                        : "w-2 bg-border hover:bg-muted-foreground/60"
                  }`}
                />
              );
            })}
          </div>

          {step.ctaHref && step.ctaLabel ? (
            <Link
              href={step.ctaHref}
              onClick={() => closeTour(true)}
              className="text-[11px] font-extrabold text-court-strong hover:underline whitespace-nowrap"
            >
              {step.ctaLabel} →
            </Link>
          ) : null}
        </div>

        {/* Footer Controls: Skip / Back / Next */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border">
          {isFirst ? (
            <button
              type="button"
              onClick={() => closeTour(true)}
              className="rounded-xl px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Skip tour
            </button>
          ) : (
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted/60 px-3.5 py-2 text-xs font-bold hover:border-court/40 hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          )}

          <button
            ref={nextBtnRef}
            type="button"
            onClick={() => {
              if (isLast) closeTour(true);
              else nextStep();
            }}
            className="btn-tactile-court inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
          >
            <span>{isLast ? "Start Playing" : "Next"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const startTour = useCallback((fromStep = 0) => {
    const safeIdx = Math.max(0, Math.min(fromStep, FIERO_TOUR_STEPS.length - 1));
    setStepIndex(safeIdx);
    setIsOpen(true);
  }, []);

  const closeTour = useCallback((markDone = true) => {
    setIsOpen(false);
    if (markDone) {
      try {
        window.localStorage.setItem(TOUR_DONE_KEY, "1");
      } catch {
        // Ignore storage restrictions
      }
    }
  }, []);

  const nextStep = useCallback(() => {
    setStepIndex((i) => Math.min(i + 1, FIERO_TOUR_STEPS.length - 1));
  }, []);

  const prevStep = useCallback(() => {
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  const goToStep = useCallback((idx: number) => {
    setStepIndex(Math.max(0, Math.min(idx, FIERO_TOUR_STEPS.length - 1)));
  }, []);

  return (
    <TourContext
      value={{
        isOpen,
        stepIndex,
        startTour,
        closeTour,
        nextStep,
        prevStep,
        goToStep,
      }}
    >
      {children}
      <Suspense fallback={null}>
        <TourAutoTrigger startTour={startTour} />
      </Suspense>
      <TourOverlay
        isOpen={isOpen}
        stepIndex={stepIndex}
        closeTour={closeTour}
        nextStep={nextStep}
        prevStep={prevStep}
        goToStep={goToStep}
      />
    </TourContext>
  );
}

/** Reusable button to launch or replay the interactive feature tour from any page or shell. */
export function TourTriggerButton({
  variant = "sidebar",
  label = "Guide & Tour",
  fromStep = 0,
}: {
  variant?: "sidebar" | "mobile-icon" | "pill" | "card-action";
  label?: string;
  fromStep?: number;
}) {
  const { startTour } = useFieroTour();

  if (variant === "mobile-icon") {
    return (
      <button
        type="button"
        data-tour="nav-guide"
        onClick={() => startTour(fromStep)}
        aria-label="Open interactive feature guide and tour"
        title="Guide & Tour"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-muted text-foreground hover:border-court/40 cursor-pointer"
      >
        <HelpCircle className="h-4 w-4 text-court-strong" aria-hidden="true" />
      </button>
    );
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => startTour(fromStep)}
        className="inline-flex items-center gap-1.5 rounded-xl bg-court text-court-fg px-3 py-1.5 text-xs font-extrabold hover:brightness-105 transition-all cursor-pointer shrink-0"
      >
        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === "card-action") {
    return (
      <button
        type="button"
        onClick={() => startTour(fromStep)}
        className="btn-tactile-court inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold cursor-pointer"
      >
        <Compass className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-tour="nav-guide"
      onClick={() => startTour(fromStep)}
      className="w-full flex items-center justify-between rounded-xl border border-court/30 bg-court-soft/50 px-3.5 py-2.5 text-xs font-bold text-court-strong hover:border-court hover:bg-court-soft transition-colors cursor-pointer"
    >
      <span className="flex items-center gap-2.5">
        <HelpCircle className="h-4 w-4 text-court-strong shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
      <span className="rounded-full bg-volt px-2 py-0.5 text-[10px] font-black text-volt-fg">
        6 steps
      </span>
    </button>
  );
}
