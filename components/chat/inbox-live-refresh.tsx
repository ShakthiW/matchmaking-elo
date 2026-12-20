"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRealtime } from "@/components/chat/realtime-provider";

/** Re-renders the server inbox when a message or status change arrives live. */
export function InboxLiveRefresh() {
  const subscribe = useRealtime()?.subscribe;
  const router = useRouter();
  useEffect(() => {
    if (!subscribe) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribe((ev) => {
      if (ev.type !== "message.new" && ev.type !== "conversation.updated" && ev.type !== "reconnected") return;
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 250); // collapse bursts into one refresh
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [subscribe, router]);
  return null;
}
