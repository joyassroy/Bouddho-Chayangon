import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang, t } from "@/lib/i18n";
import { PostCard } from "@/components/PostCard";

async function PostsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; type?: string }>;
}) {
  const [lang, params] = await Promise.all([getServerLang(), searchParams]);
  const labels = t(lang);
  const q = params.q?.trim() || "";
  const categorySlug = params.category || "";
  const typeFilter = params.type || "";

  const [categories, posts] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
        ...(q
          ? {
              OR: [
                { titleBn: { contains: q } },
                { titleEn: { contains: q } },
                { excerptBn: { contains: q } },
                { excerptEn: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        author: { select: { name: true } },
        _count: { select: { comments: true, reactions: true } },
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
    }),
  ]);

  const buildUrl = (next: { category?: string; type?: string; q?: string }) => {
    const sp = new URLSearchParams();
    const c = next.category !== undefined ? next.category : categorySlug;
    const tp = next.type !== undefined ? next.type : typeFilter;
    const query = next.q !== undefined ? next.q : q;
    if (c) sp.set("category", c);
    if (tp) sp.set("type", tp);
    if (query) sp.set("q", query);
    const qs = sp.toString();
    return qs ? `/posts?${qs}` : "/posts";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
            {lang === "bn" ? "সংগঠনের প্রকাশনা" : "Community Publications"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
            {labels.navPosts}
          </h1>
        </div>

        {/* Accessible Search Form */}
        <search>
          <form action="/posts" method="GET" className="flex items-center gap-2">
            {categorySlug && (
              <input type="hidden" name="category" value={categorySlug} />
            )}
            {typeFilter && <input type="hidden" name="type" value={typeFilter} />}
            <label htmlFor="posts-search" className="visually-hidden">
              {labels.searchPlaceholder}
            </label>
            <input
              id="posts-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder={labels.searchPlaceholder}
              enterKeyHint="search"
              className="bc-input min-w-56 sm:min-w-72"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] cursor-pointer shrink-0 min-h-[46px]"
            >
              <Search className="w-4 h-4" />
              {labels.searchBtn}
            </button>
          </form>
        </search>
      </div>

      {/* Category & Type Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={buildUrl({ category: "" })}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
            !categorySlug
              ? "bg-[var(--maroon)] text-white border-transparent"
              : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
          }`}
        >
          {labels.allCategories}
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={buildUrl({ category: cat.slug })}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              categorySlug === cat.slug
                ? "bg-[var(--maroon)] text-white border-transparent"
                : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
            }`}
          >
            {lang === "bn" ? cat.nameBn : cat.nameEn}
          </Link>
        ))}

        <span className="mx-1 text-[var(--border)]">|</span>

        {[
          { key: "", labelBn: "সব ধরন", labelEn: "All Types" },
          { key: "POST", labelBn: "পোস্ট", labelEn: "Articles" },
          { key: "VLOG", labelBn: "ভ্লগ", labelEn: "Vlogs" },
          { key: "NOTICE", labelBn: "বিজ্ঞপ্তি", labelEn: "Notices" },
          { key: "PHOTO_STORY", labelBn: "ফটো স্টোরি", labelEn: "Photo Stories" },
        ].map((tp) => (
          <Link
            key={tp.key || "all"}
            href={buildUrl({ type: tp.key })}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              typeFilter === tp.key
                ? "bg-[var(--saffron)] text-[var(--saffron-text)] border-transparent font-semibold"
                : "bg-[var(--surface-muted)] border-[var(--border)] hover:border-[var(--saffron)]"
            }`}
          >
            {lang === "bn" ? tp.labelBn : tp.labelEn}
          </Link>
        ))}
      </div>

      {/* Results Grid */}
      {posts.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
          {lang === "bn"
            ? "এই ফিল্টারে কোনো পোস্ট পাওয়া যায়নি।"
            : "No posts found matching your filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; type?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          লোড হচ্ছে...
        </div>
      }
    >
      <PostsContent searchParams={searchParams} />
    </Suspense>
  );
}
