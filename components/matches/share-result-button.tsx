"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { emitToast } from "@/components/ui/toast-provider";

export function ShareMatchResultButton({
  summaryText,
}: {
  summaryText: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(`${summaryText}\n${url}`);
      setCopied(true);
      emitToast({
        title: "Match result copied for WhatsApp!",
        description: "Share your Elo update with your Colombo badminton group.",
        tone: "celebrate",
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      emitToast({
        title: "Could not copy result",
        description: "Copy the URL manually to share.",
        tone: "error",
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="btn-tactile-volt inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copied for WhatsApp!</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Share Result on WhatsApp</span>
        </>
      )}
    </button>
  );
}

