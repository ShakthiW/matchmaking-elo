"use client";

import { createContext, use, useCallback, useEffect, useRef, useState } from "react";
import { getRealtimeTicketAction, getUnreadMessagesAction } from "@/lib/actions/chat";

// One live connection per tab (docs/community.md §4). Events from the API:
//   message.new · conversation.read · conversation.updated · typing · ready
// plus a local "reconnected" event after the socket comes back, so screens can catch up.
// When the socket is down, `connected` is false and screens fall back to polling.

export type RealtimeEvent = {
  type: string;
  conversation_id?: string;
  data?: unknown;
};

type Listener = (ev: RealtimeEvent) => void;

type RealtimeContextValue = {
  connected: boolean;
  subscribe: (fn: Listener) => () => void;
  send: (ev: { type: "typing"; conversation_id: string }) => boolean;
  unread: number;
  refreshUnread: () => void;
};

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function useRealtime() {
  return use(RealtimeContext);
}

const POLL_MS = 10_000;

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [unread, setUnread] = useState(0);
  const listeners = useRef(new Set<Listener>());
  const socketRef = useRef<WebSocket | null>(null);

  const refreshUnread = () => {
    getUnreadMessagesAction()
      .then(setUnread)
      .catch(() => {});
  };

  useEffect(() => {
    let stopped = false;
    let attempt = 0;
    let everConnected = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    async function connect() {
      if (stopped) return;
      const t = await getRealtimeTicketAction().catch(() => null);
      if (stopped) return;
      if (!t) {
        scheduleRetry();
        return;
      }
      const ws = new WebSocket(`${t.url}?ticket=${encodeURIComponent(t.ticket)}`);
      socketRef.current = ws;
      ws.onmessage = (e) => {
        let ev: RealtimeEvent;
        try {
          ev = JSON.parse(e.data as string) as RealtimeEvent;
        } catch {
          return;
        }
        if (ev.type === "ready") {
          attempt = 0;
          setConnected(true);
          refreshUnread();
          // Tell screens to fetch anything they missed while disconnected.
          if (everConnected) for (const fn of listeners.current) fn({ type: "reconnected" });
          everConnected = true;
          return;
        }
        if (ev.type === "message.new" || ev.type === "conversation.read") refreshUnread();
        for (const fn of listeners.current) fn(ev);
      };
      ws.onclose = () => {
        if (socketRef.current === ws) socketRef.current = null;
        setConnected(false);
        scheduleRetry();
      };
      ws.onerror = () => ws.close();
    }

    function scheduleRetry() {
      if (stopped) return;
      attempt += 1;
      // 1s, 2s, 4s … capped at 30s, with jitter so a deploy doesn't reconnect everyone at once
      const delay = Math.min(30_000, 1000 * 2 ** Math.min(attempt - 1, 5)) * (0.7 + Math.random() * 0.6);
      clearTimeout(retryTimer);
      retryTimer = setTimeout(connect, delay);
    }

    function onVisible() {
      if (document.visibilityState === "visible" && !socketRef.current) {
        attempt = 0;
        clearTimeout(retryTimer);
        connect();
      }
    }

    connect();
    refreshUnread();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);

  // Fallback: keep the badge fresh while the live connection is down.
  useEffect(() => {
    if (connected) return;
    const id = setInterval(refreshUnread, POLL_MS);
    return () => clearInterval(id);
  }, [connected]);

  // Stable identities, so consumers can subscribe once instead of on every badge change.
  const subscribe = useCallback((fn: Listener) => {
    listeners.current.add(fn);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);
  const send = useCallback((ev: { type: "typing"; conversation_id: string }) => {
    const ws = socketRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(ev));
    return true;
  }, []);

  const value: RealtimeContextValue = { connected, unread, refreshUnread, subscribe, send };

  return <RealtimeContext value={value}>{children}</RealtimeContext>;
}

export function UnreadMessagesBadge({ compact = false }: { compact?: boolean }) {
  const rt = useRealtime();
  const count = rt?.unread ?? 0;
  if (count <= 0) return null;
  const label = count > 9 ? "9+" : String(count);
  return compact ? (
    <span
      aria-label={`${count} unread messages`}
      className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-smash px-1 text-[10px] font-black text-smash-fg tabular-nums ring-2 ring-surface"
    >
      {label}
    </span>
  ) : (
    <span
      aria-label={`${count} unread messages`}
      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-smash px-1.5 text-[10px] font-black text-smash-fg tabular-nums"
    >
      {label}
    </span>
  );
}
