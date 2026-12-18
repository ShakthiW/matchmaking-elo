"use client";

import { useState, useTransition } from "react";
import { MessageSquareHeart, Star } from "lucide-react";
import { submitSessionFeedbackAction } from "@/lib/actions/admin";
import type { SessionFeedbackSummary } from "@/lib/api/leaderboards";

const FEEDBACK_TAGS = [
  { id: "fair_elo_mix", label: "Fair Elo balance" },
  { id: "on_time", label: "Started on time" },
  { id: "great_court", label: "Great court" },
  { id: "good_shuttles", label: "Good shuttles" },
  { id: "friendly_host", label: "Well organized" },
] as const;

export function AttendeeFeedbackForm({ sessionId }: { sessionId: string }) {
  const [pending, startTransition] = useTransition();
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState<string[]>(["fair_elo_mix"]);
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{ error?: string; success?: string }>({});

  function toggleTag(id: string) {
    setTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitSessionFeedbackAction(sessionId, {
        rating,
        tags,
        comment,
      });
      setFeedback(res);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 space-y-4"
    >
      <div>
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <MessageSquareHeart className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Anonymous Session Feedback</span>
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Your name is never shown to the organizer — helps improve Colombo club nights.
        </p>
      </div>

      {feedback.error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{feedback.error}</p>
      ) : null}
      {feedback.success ? (
        <p className="rounded-xl bg-court-soft px-3 py-2 text-xs font-medium text-court-strong">
          {feedback.success}
        </p>
      ) : (
        <>
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Session star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} stars`}
                className={`p-1.5 rounded-lg transition-colors ${
                  n <= rating ? "text-accent-amber" : "text-muted-foreground/40"
                }`}
              >
                <Star className="h-5 w-5 fill-current" aria-hidden="true" />
              </button>
            ))}
            <span className="ml-2 text-xs font-semibold tabular-nums">{rating}/5</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FEEDBACK_TAGS.map((t) => {
              const active = tags.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTag(t.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                    active
                      ? "border-court bg-court-soft text-court-strong"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <input
            id="session-feedback-comment"
            name="comment"
            type="text"
            maxLength={400}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Optional anonymous note for the host..."
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-court"
          />

          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-court px-4 py-2 text-xs font-semibold text-white hover:bg-court-strong disabled:opacity-60"
          >
            {pending ? "Sending..." : "Send Anonymous Feedback"}
          </button>
        </>
      )}
    </form>
  );
}

export function OrganizerFeedbackCard({
  summary,
}: {
  summary: SessionFeedbackSummary;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <MessageSquareHeart className="h-4 w-4 text-court" aria-hidden="true" />
          <span>Anonymous Attendee Feedback (Host View)</span>
        </h2>
        <span className="text-xs font-bold tabular-nums text-accent-amber">
          {summary.response_count > 0
            ? `★ ${summary.average_rating} (${summary.response_count})`
            : "No responses yet"}
        </span>
      </div>

      {Object.keys(summary.tag_counts).length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(summary.tag_counts).map(([tag, count]) => (
            <span
              key={tag}
              className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium capitalize"
            >
              {tag.replaceAll("_", " ")} · {count}
            </span>
          ))}
        </div>
      ) : null}

      {summary.comments.length > 0 ? (
        <ul className="space-y-1.5 text-xs text-muted-foreground">
          {summary.comments.map((c, idx) => (
            <li key={idx} className="rounded-xl bg-surface-muted/60 px-3 py-2">
              &ldquo;{c}&rdquo;
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

