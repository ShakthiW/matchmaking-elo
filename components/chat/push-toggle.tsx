"use client";

import { useEffect, useState } from "react";
import { BellRing, Share, X } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";
import {
  getPushConfigAction,
  removePushSubscriptionAction,
  savePushSubscriptionAction,
} from "@/lib/actions/chat";

// Web Push opt-in (docs/community.md §4.4). iPhone and iPad only allow push
// for sites added to the Home Screen, so there we explain that step first.

type View = "hidden" | "ios-install" | "off" | "on" | "denied";

const DISMISS_KEY = "fiero_push_card_dismissed";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function isIOS() {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

async function registration() {
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

export function PushToggle() {
  const [view, setView] = useState<View>("hidden");
  const [publicKey, setPublicKey] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
      if (!supported) {
        if (isIOS() && !isStandalone() && !localStorage.getItem(DISMISS_KEY)) setView("ios-install");
        return;
      }
      const cfg = await getPushConfigAction();
      if (cancelled || !cfg?.enabled || !cfg.public_key) return;
      setPublicKey(cfg.public_key);
      if (Notification.permission === "denied") {
        setView("denied");
        return;
      }
      const reg = await registration();
      const sub = await reg.pushManager.getSubscription();
      if (cancelled) return;
      if (sub) {
        // Re-save in case this device was removed on the server.
        savePushSubscriptionAction(sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } });
        setView("on");
      } else {
        setView(localStorage.getItem(DISMISS_KEY) ? "hidden" : "off");
      }
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function enable() {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setView(permission === "denied" ? "denied" : "off");
        return;
      }
      const reg = await registration();
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });
      const res = await savePushSubscriptionAction(
        sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
      );
      if (!res.ok) throw new Error(res.error);
      setView("on");
      emitToast({ title: "Notifications on", description: "We'll let you know about new messages when you're away." });
    } catch (err) {
      emitToast({
        title: "Couldn't turn on notifications",
        description: err instanceof Error ? err.message : "Please try again.",
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removePushSubscriptionAction(sub.endpoint);
        await sub.unsubscribe();
      }
      setView("off");
    } finally {
      setBusy(false);
    }
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setView("hidden");
  }

  if (view === "hidden") return null;

  if (view === "ios-install") {
    return (
      <div className="relative rounded-2xl border border-border bg-surface p-4 pr-10 text-xs">
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="absolute right-2 top-2 rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <p className="flex items-center gap-2 font-bold text-sm">
          <BellRing className="h-4 w-4 text-court" aria-hidden="true" />
          Get message alerts on your iPhone
        </p>
        <p className="mt-1.5 leading-relaxed text-muted-foreground">
          Tap <Share className="inline h-3.5 w-3.5 align-text-bottom" aria-label="Share" /> in Safari, then{" "}
          <strong className="text-foreground">Add to Home Screen</strong>. Open Fiero from there and turn on notifications.
        </p>
      </div>
    );
  }

  if (view === "denied") {
    return (
      <p className="rounded-2xl border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
        Notifications are blocked for Fiero. You can allow them in your browser&apos;s site settings.
      </p>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-xs">
      <p className="flex items-center gap-2">
        <BellRing className={`h-4 w-4 shrink-0 ${view === "on" ? "text-court" : "text-muted-foreground"}`} aria-hidden="true" />
        <span>
          <span className="block font-bold">{view === "on" ? "Notifications are on" : "Turn on notifications"}</span>
          <span className="text-muted-foreground">
            {view === "on" ? "You'll hear about new messages when you're not in the app." : "Know when your opponent replies, even with Fiero closed."}
          </span>
        </span>
      </p>
      <div className="flex shrink-0 items-center gap-1">
        {view === "on" ? (
          <button type="button" onClick={disable} disabled={busy} className="rounded-xl border border-border px-3 py-1.5 font-bold hover:bg-surface-muted disabled:opacity-60">
            Turn off
          </button>
        ) : (
          <>
            <button type="button" onClick={enable} disabled={busy} className="btn-tactile-court rounded-xl px-3 py-1.5 font-extrabold disabled:opacity-60">
              {busy ? "…" : "Turn on"}
            </button>
            <button type="button" onClick={dismiss} aria-label="Not now" className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
