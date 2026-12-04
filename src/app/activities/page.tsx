import { Suspense } from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { PostCard } from "@/components/PostCard";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function ActivitiesContent({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const [lang, params, posts] = await Promise.all([
    getServerLang(),
    searchParams,
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      include: {
        category: true,
        author: { select: { name: true } },
        _count: { select: { comments: true, reactions: true } },
      },
      orderBy: { publishedAt: "desc" },
    }),
  ]);

  const year = params.year || "ALL";
  const filtered =
    year === "ALL"
      ? posts
      : posts.filter(
          (p) => String(new Date(p.publishedAt).getFullYear()) === year
        );

  const years = [
    { key: "ALL", bn: "সকল বছর", en: "All Years" },
    { key: "2026", bn: "২০২৬", en: "2026" },
    { key: "2025", bn: "২০২৫", en: "2025" },
    { key: "2024", bn: "২০২৪", en: "2024" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
            <Calendar className="w-3.5 h-3.5" />
            {lang === "bn" ? "বছর অনুযায়ী আর্কাইভ" : "Annual Activity Archive"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
            {lang === "bn" ? "কার্যক্রম (বছর অনুযায়ী)" : "Activities by Year"}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {years.map((y) => (
            <Link
              key={y.key}
              href={y.key === "ALL" ? "/activities" : `/activities?year=${y.key}`}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                year === y.key
                  ? "bg-[var(--maroon)] text-white border-transparent"
                  : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
              }`}
            >
              {lang === "bn" ? y.bn : y.en}
            </Link>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-center space-y-2">
          <p className="text-sm text-[var(--text-muted)]">
            {lang === "bn"
              ? `${year} সালের কার্যক্রমগুলো শীঘ্রই অ্যাডমিন প্যানেল থেকে যুক্ত করা হবে।`
              : `Activities for ${year} will be added from the Admin Panel soon.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  return (
    <Suspense fallback={<SacredLotusLoader label="কার্যক্রম লোড হচ্ছে..." />}>
      <ActivitiesContent searchParams={searchParams} />
    </Suspense>
  );
}
