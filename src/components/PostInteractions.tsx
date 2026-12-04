"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Heart,
  Flame,
  Bookmark,
  Share2,
  Check,
  Send,
  MessageSquare,
} from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

interface CommentItem {
  id: string;
  body: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl: string | null };
}

interface PostInteractionsProps {
  postId: string;
  lang: Lang;
  isLoggedIn: boolean;
  initialCounts: { SADHU: number; LOVE: number; INSPIRE: number };
  initialUserReaction: string | null;
  initialBookmarked: boolean;
  initialComments: CommentItem[];
}

export function PostInteractions({
  postId,
  lang,
  isLoggedIn,
  initialCounts,
  initialUserReaction,
  initialBookmarked,
  initialComments,
}: PostInteractionsProps) {
  const [counts, setCounts] = useState(initialCounts);
  const [userReaction, setUserReaction] = useState(initialUserReaction);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [comments, setComments] = useState(initialComments);
  const [commentBody, setCommentBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleReact = async (type: "SADHU" | "LOVE" | "INSPIRE") => {
    if (!isLoggedIn) {
      setStatusMsg(
        lang === "bn"
          ? "প্রতিক্রিয়া জানাতে অনুগ্রহ করে লগইন করুন।"
          : "Please sign in to react."
      );
      return;
    }

    const res = await fetch(`/api/posts/${postId}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "react", type }),
    });
    if (!res.ok) return;
    const data = await res.json();

    setCounts((prev) => {
      const next = { ...prev };
      if (userReaction && userReaction in next) {
        next[userReaction as keyof typeof next] = Math.max(
          0,
          next[userReaction as keyof typeof next] - 1
        );
      }
      if (data.reacted && data.type in next) {
        next[data.type as keyof typeof next] += 1;
      }
      return next;
    });
    setUserReaction(data.reacted ? data.type : null);
  };

  const handleBookmark = async () => {
    if (!isLoggedIn) {
      setStatusMsg(
        lang === "bn"
          ? "সংরক্ষণ করতে অনুগ্রহ করে লগইন করুন।"
          : "Please sign in to bookmark."
      );
      return;
    }
    const res = await fetch(`/api/posts/${postId}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "bookmark" }),
    });
    if (!res.ok) return;
    const data = await res.json();
    setBookmarked(Boolean(data.bookmarked));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${postId}/interact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "comment", body: commentBody }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => [data.comment, ...prev]);
        setCommentBody("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const reactionButtons: Array<{
    key: "SADHU" | "LOVE" | "INSPIRE";
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "SADHU",
      label: lang === "bn" ? "সাধু" : "Sadhu",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      key: "LOVE",
      label: lang === "bn" ? "শ্রদ্ধা" : "Respect",
      icon: <Heart className="w-4 h-4" />,
    },
    {
      key: "INSPIRE",
      label: lang === "bn" ? "প্রেরণা" : "Inspire",
      icon: <Flame className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Reactions & Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4 border-y border-[var(--border)]">
        <div className="flex flex-wrap items-center gap-2">
          {reactionButtons.map((btn) => {
            const active = userReaction === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => handleReact(btn.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--saffron)] text-[var(--saffron-text)] border-transparent"
                    : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
                }`}
              >
                {btn.icon}
                <span>{btn.label}</span>
                <span className="opacity-80">({counts[btn.key]})</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBookmark}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              bookmarked
                ? "bg-[var(--maroon)] text-white border-transparent"
                : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--maroon)]"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {bookmarked
                ? lang === "bn"
                  ? "সংরক্ষিত"
                  : "Saved"
                : lang === "bn"
                  ? "সংরক্ষণ"
                  : "Save"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--emerald)]" />
                <span>{lang === "bn" ? "কপি হয়েছে" : "Copied"}</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>{lang === "bn" ? "শেয়ার" : "Share"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div role="status" className="text-sm text-[var(--maroon)] font-medium">
          {statusMsg}{" "}
          <Link href="/login" className="underline font-bold">
            {lang === "bn" ? "লগইন করুন" : "Sign In"}
          </Link>
        </div>
      )}

      {/* Comments Section */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[var(--saffron)]" />
          {lang === "bn" ? `মন্তব্য (${comments.length})` : `Comments (${comments.length})`}
        </h2>

        {isLoggedIn ? (
          <form onSubmit={handleComment} className="space-y-3">
            <label htmlFor="comment-input" className="block text-sm font-medium">
              {lang === "bn" ? "আপনার মতামত লিখুন" : "Share your thoughts"}
            </label>
            <textarea
              id="comment-input"
              name="comment"
              rows={3}
              required
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={
                lang === "bn"
                  ? "এই পোস্ট বা ভ্লগ সম্পর্কে আপনার অনুভূতি লিখুন..."
                  : "Write your reflection on this post..."
              }
              className="bc-input"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {lang === "bn" ? "মন্তব্য প্রকাশ করুন" : "Post Comment"}
            </button>
          </form>
        ) : (
          <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm flex flex-wrap items-center justify-between gap-3">
            <span>
              {lang === "bn"
                ? "মন্তব্য প্রকাশ করতে সদস্য অ্যাকাউন্টে লগইন করুন।"
                : "Please sign in to join the discussion."}
            </span>
            <Link
              href="/login"
              className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]"
            >
              {lang === "bn" ? "লগইন" : "Sign In"}
            </Link>
          </div>
        )}

        <div className="space-y-3">
          {comments.map((c) => (
            <div
              key={c.id}
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-semibold text-sm">{c.user.name}</span>
                <span className="text-xs text-[var(--text-muted)]">
                  {formatDateBn(c.createdAt, lang)}
                </span>
              </div>
              <p className="text-sm text-[var(--text)] whitespace-pre-line">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
