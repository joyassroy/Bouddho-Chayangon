import Link from "next/link";
import { Play, Pin, MessageCircle, Heart, Calendar } from "lucide-react";
import { formatDateBn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n";

export interface PostCardData {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  excerptBn: string;
  excerptEn: string;
  type: string;
  coverImage: string | null;
  duration: string | null;
  authorName?: string | null;
  isPinned: boolean;
  publishedAt: Date | string;
  author: { name: string };
  category: { nameBn: string; nameEn: string; accentColor: string };
  _count: { comments: number; reactions: number };
}

export function PostCard({ post, lang }: { post: PostCardData; lang: Lang }) {
  const isVlog = post.type === "VLOG";
  const title = lang === "bn" ? post.titleBn : post.titleEn;
  const excerpt = lang === "bn" ? post.excerptBn : post.excerptEn;
  const categoryName = lang === "bn" ? post.category.nameBn : post.category.nameEn;

  return (
    <article className="bc-card group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-sm hover:shadow-md hover:border-[var(--saffron)]/60 transition-all duration-200">
      <Link href={`/posts/${post.slug}`} className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-muted)] block">
        <img
          src={post.coverImage || "/images/hero-stupa.jpg"}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: post.category.accentColor || "#B86B0B" }}
          >
            {categoryName}
          </span>
          {post.isPinned && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--maroon)] text-white">
              <Pin className="w-3 h-3" />
              {lang === "bn" ? "পিন করা" : "Pinned"}
            </span>
          )}
        </div>

        {/* Vlog play badge */}
        {isVlog && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--saffron)] text-[var(--saffron-text)] shadow-xl group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </span>
          </div>
        )}

        {isVlog && post.duration && (
          <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md text-xs font-semibold bg-black/80 text-white">
            {post.duration}
          </span>
        )}
      </Link>

      <div className="flex-1 p-5 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-2">
          <Calendar className="w-3.5 h-3.5 text-[var(--saffron)]" />
          <span>{formatDateBn(post.publishedAt, lang)}</span>
          <span>•</span>
          <span className="truncate">
            {post.authorName || post.author.name}
          </span>
        </div>

        <Link href={`/posts/${post.slug}`}>
          <h3 className="font-display text-lg font-bold leading-snug group-hover:text-[var(--saffron)] transition-colors line-clamp-2">
            {title}
          </h3>
        </Link>

        <p className="mt-2 text-sm text-[var(--text-muted)] line-clamp-2 flex-1">
          {excerpt}
        </p>

        <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-[var(--maroon)]" />
              {post._count.reactions}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5 text-[var(--saffron)]" />
              {post._count.comments}
            </span>
          </div>
          <Link
            href={`/posts/${post.slug}`}
            className="font-semibold text-[var(--saffron)] hover:underline"
          >
            {isVlog
              ? lang === "bn"
                ? "ভ্লগ দেখুন →"
                : "Watch Vlog →"
              : lang === "bn"
                ? "পড়ুন →"
                : "Read →"}
          </Link>
        </div>
      </div>
    </article>
  );
}
