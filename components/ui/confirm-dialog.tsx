"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  pending = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;

    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  // Safari fallback for closedby="any" backdrop light-dismiss (Modern Web Guidance)
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && !pending) {
        dlg.close("");
      }
      pressedOutside = false;
    };

    dlg.addEventListener("pointerdown", onDown);
    dlg.addEventListener("pointerup", onUp);
    return () => {
      dlg.removeEventListener("pointerdown", onDown);
      dlg.removeEventListener("pointerup", onUp);
    };
  }, [pending]);

  function handleClose() {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const val = dlg.returnValue;
    dlg.returnValue = "";
    if (val === "confirm") {
      onConfirm();
    } else {
      onCancel();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: pending ? "none" : "any" } as Record<string, string>)}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      onCancel={(e) => {
        if (pending) {
          e.preventDefault();
        }
      }}
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl"
    >
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                tone === "danger"
                  ? "bg-smash-soft text-smash"
                  : "bg-court-soft text-court-strong"
              }`}
              aria-hidden="true"
            >
              <AlertTriangle className="h-4.5 w-4.5" />
            </span>
            <div>
              <h1 id={titleId} className="text-base font-extrabold leading-snug">
                {title}
              </h1>
              <p
                id={descId}
                className="mt-1 text-xs text-muted-foreground leading-relaxed"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={pending}
            onClick={() => dialogRef.current?.close("")}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            autoFocus
            disabled={pending}
            onClick={() => dialogRef.current?.close("cancel")}
            className="rounded-xl border border-border bg-surface-muted px-4 py-2 text-xs font-bold text-foreground hover:bg-border/60 transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              onConfirm();
            }}
            className={`${
              tone === "danger" ? "btn-tactile-smash" : "btn-tactile-court"
            } rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60`}
          >
            {pending ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

