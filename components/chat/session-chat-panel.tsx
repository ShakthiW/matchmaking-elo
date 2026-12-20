import { MessageCircle } from "lucide-react";
import { ChatThread } from "@/components/chat/chat-thread";
import { getConversationMessages, getSessionConversation } from "@/lib/api/chat";
import { requireSession } from "@/lib/auth/session";

// Session chat, now on the shared conversations system (live, read state, reports).
export async function SessionChatPanel({ sessionId }: { sessionId: string }) {
  const me = await requireSession();
  const conversation = await getSessionConversation(sessionId);
  const page = conversation ? await getConversationMessages(conversation.id) : null;

  if (!conversation || !page) {
    return (
      <section className="rounded-2xl border border-dashed border-border bg-surface/60 p-5 text-xs text-muted-foreground">
        Session chat can&apos;t load right now.
      </section>
    );
  }

  return (
    <div className="space-y-2">
      <div>
        <h2 className="text-sm font-bold flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Session chat</span>
        </h2>
        <p className="text-xs text-muted-foreground">
          Court numbers, shuttles and rides. Only confirmed and waitlisted players can see this.
        </p>
      </div>
      <ChatThread
        conversation={conversation}
        initialMessages={page.messages}
        initialHasMore={page.has_more}
        viewerId={me.user.id}
        embedded
      />
    </div>
  );
}
