"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Sparkles, X } from "lucide-react";

export type ToastTone = "success" | "error" | "info" | "celebrate";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
}

const TOAST_EVENT = "rally-toast";

export function emitToast(msg: Omit<ToastMessage, "id">) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastMessage>(TOAST_EVENT, {
      detail: {
        ...msg,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      },
    })
  );
}

export function ToastRegion() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [paused, setPaused] = useState(false);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<ToastMessage>).detail;
      if (!detail) return;
      setToasts((prev) => [...prev.slice(-2), detail]);

      // Progressive enhancement: native ariaNotify where supported
      const doc = document as Document & {
        ariaNotify?: (text: string) => void;
      };
      if (typeof doc.ariaNotify === "function") {
        doc.ariaNotify(
          detail.description
            ? `${detail.title}. ${detail.description}`
            : detail.title
        );
      }
    };

    window.addEventListener(TOAST_EVENT, handler);
    return () => window.removeEventListener(TOAST_EVENT, handler);
  }, []);

  useEffect(() => {
    if (toasts.length === 0 || paused) return;
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.slice(1));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toasts, paused]);

  return (
    <div
      role="region"
      aria-label="Status notifications"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-none fixed inset-x-3 top-14 z-50 flex flex-col items-end gap-2 md:inset-x-auto md:top-auto md:bottom-5 md:right-5 md:w-96"
    >
      {/* Pre-mounted live region fallback for screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {toasts.length > 0
          ? `${toasts[toasts.length - 1].title} ${toasts[toasts.length - 1].description ?? ""}`
          : ""}
      </div>

      {toasts.map((t) => {
        const tone = t.tone ?? "success";
        return (
          <div
            key={t.id}
            className={`pointer-events-auto w-full rounded-2xl border p-3.5 shadow-lg flex items-start justify-between gap-3 text-xs ${
              tone === "error"
                ? "border-smash/40 bg-surface text-foreground"
                : tone === "celebrate"
                  ? "border-volt/60 bg-hero text-hero-fg"
                  : "border-court/40 bg-surface text-foreground"
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {tone === "error" ? (
                <AlertCircle
                  className="h-4 w-4 text-smash shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : tone === "celebrate" ? (
                <Sparkles
                  className="h-4 w-4 text-volt shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-4 w-4 text-court shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="font-extrabold leading-snug">{t.title}</p>
                {t.description ? (
                  <p
                    className={`mt-0.5 leading-snug ${
                      tone === "celebrate"
                        ? "text-hero-muted"
                        : "text-muted-foreground"
                    }`}
                  >
                    {t.description}
                  </p>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg cursor-pointer ${
                tone === "celebrate"
                  ? "text-hero-muted hover:bg-white/10 hover:text-hero-fg"
                  : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

