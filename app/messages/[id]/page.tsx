import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChatThread } from "@/components/chat/chat-thread";
import { getConversation, getConversationMessages, getFeatures } from "@/lib/api/chat";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chat",
};

async function ChatContent({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  const [session, { id }] = await Promise.all([requireSession(), paramsPromise]);
  const [conversation, page, features] = await Promise.all([
    getConversation(id),
    getConversationMessages(id),
    getFeatures(),
  ]);

  if (!conversation || !page) {
    return (
      <div className="rally-card rounded-2xl p-10 text-center space-y-3">
        <h1 className="text-lg font-bold">Chat not found</h1>
        <p className="text-xs text-muted-foreground">It may have been removed, or you&apos;re not part of it.</p>
        <Link href="/messages" className="btn-tactile-court inline-block rounded-xl px-4 py-2 text-xs font-extrabold">
          Back to Messages
        </Link>
      </div>
    );
  }

  const subtitle =
    conversation.kind === "session"
      ? "Session chat"
      : conversation.members.length > 2
        ? `${conversation.members.length} players`
        : "Match chat";

  return (
    <div className="-mx-4 -my-6 md:mx-0 md:my-0 md:overflow-hidden md:rounded-2xl md:border md:border-border bg-background">
      <header className="flex items-center gap-3 border-b border-border bg-surface px-3 py-2.5">
        <Link
          href="/messages"
          aria-label="Back to messages"
          className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-surface-muted"
        >
          <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold">{conversation.title}</h1>
          <p className="text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
      </header>
      <ChatThread
        key={conversation.id}
        conversation={conversation}
        initialMessages={page.messages}
        initialHasMore={page.has_more}
        viewerId={session.user.id}
        friendsEnabled={features.friends}
      />
    </div>
  );
}

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="max-w-2xl mx-auto">
      <Suspense fallback={<div className="h-[60dvh] animate-pulse rounded-2xl bg-surface-muted" aria-hidden="true" />}>
        <ChatContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
