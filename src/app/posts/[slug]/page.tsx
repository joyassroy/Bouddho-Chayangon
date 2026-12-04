import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Eye, ExternalLink, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { formatDateBn } from "@/lib/utils";
import { parseImageList } from "@/lib/nav-config";
import { VideoPlayer } from "@/components/VideoPlayer";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { PostInteractions } from "@/components/PostInteractions";

async function PostDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, lang, user] = await Promise.all([
    params,
    getServerLang(),
    getSessionUser(),
  ]);

  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      category: true,
      author: {
        select: {
          name: true,
          profile: { select: { designation: true, designationEn: true } },
        },
      },
      reactions: true,
      bookmarks: true,
      comments: {
        where: { isApproved: true },
        include: {
          user: { select: { id: true, name: true, avatarUrl: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!post) {
    notFound();
  }

  // Increment view count safely without blocking render
  await prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  });

  const title = lang === "bn" ? post.titleBn : post.titleEn;
  const content = lang === "bn" ? post.contentBn : post.contentEn;
  const categoryName = lang === "bn" ? post.category.nameBn : post.category.nameEn;

  const counts = {
    SADHU: post.reactions.filter((r) => r.type === "SADHU").length,
    LOVE: post.reactions.filter((r) => r.type === "LOVE").length,
    INSPIRE: post.reactions.filter((r) => r.type === "INSPIRE").length,
  };

  const userReaction = user
    ? post.reactions.find((r) => r.userId === user.id)?.type || null
    : null;
  const userBookmarked = user
    ? post.bookmarks.some((b) => b.userId === user.id)
    : false;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link
        href={post.type === "VLOG" ? "/vlogs" : "/posts"}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--saffron)] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {lang === "bn" ? "সকল প্রকাশনায় ফিরুন" : "Back to Publications"}
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: post.category.accentColor }}
          >
            {categoryName}
          </span>
          {post.seriesName && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)]">
              {post.seriesName}
            </span>
          )}
          {post.fbSourceUrl && (
            <a
              href={post.fbSourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border)] hover:border-[var(--saffron)]"
            >
              {lang === "bn" ? "মূল ফেসবুক পোস্ট" : "Original FB Post"}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-[var(--saffron)]" />
            <strong className="text-[var(--text)]">
              {post.authorName || post.author.name}
            </strong>
            {!post.authorName && post.author.profile && (
              <span>
                (
                {lang === "bn"
                  ? post.author.profile.designation
                  : post.author.profile.designationEn}
                )
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[var(--saffron)]" />
            {formatDateBn(post.publishedAt, lang)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[var(--saffron)]" />
            {post.viewCount + 1} {lang === "bn" ? "বার দেখা হয়েছে" : "views"}
          </span>
        </div>
      </header>

      {/* Video Player for Vlogs, or Auto-Sliding Gallery for Posts */}
      {(() => {
        const galleryImages = parseImageList(post.coverImage, post.imagesJson);
        if (post.type === "VLOG" && post.videoUrl) {
          return (
            <div className="space-y-6">
              <VideoPlayer
                videoUrl={post.videoUrl}
                embedType={post.embedType}
                poster={galleryImages[0] || post.coverImage}
                title={title}
              />
              {galleryImages.length > 1 && (
                <AutoImageSlider
                  images={galleryImages}
                  alt={title}
                  aspectClass="aspect-[16/9]"
                  className="rounded-3xl border border-[var(--border)] shadow-sm"
                  overlayGradient={false}
                  lang={lang}
                />
              )}
            </div>
          );
        }
        return (
          galleryImages.length > 0 && (
            <AutoImageSlider
              images={galleryImages}
              alt={title}
              aspectClass="aspect-[16/9]"
              className="rounded-3xl border border-[var(--border)] shadow-sm"
              overlayGradient={galleryImages.length > 1}
              lang={lang}
            />
          )
        );
      })()}

      {/* Rich Content Body */}
      <div className="prose-custom text-base sm:text-lg leading-relaxed whitespace-pre-line text-[var(--text)]">
        {content}
      </div>

      {/* Reactions, Bookmark, Share & Comments */}
      <PostInteractions
        postId={post.id}
        lang={lang}
        isLoggedIn={Boolean(user)}
        initialCounts={counts}
        initialUserReaction={userReaction}
        initialBookmarked={userBookmarked}
        initialComments={post.comments.map((c) => ({
          id: c.id,
          body: c.body,
          createdAt: c.createdAt.toISOString(),
          user: c.user,
        }))}
      />
    </article>
  );
}

export default function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          লোড হচ্ছে...
        </div>
      }
    >
      <PostDetailContent params={params} />
    </Suspense>
  );
}
