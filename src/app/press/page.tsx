import { Suspense } from "react";
import Link from "next/link";
import { Newspaper, Tv, ArrowRight, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { parsePagesConfig } from "@/lib/pages-config";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { PostCard } from "@/components/PostCard";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function PressContent() {
  const [lang, settings, mediaPosts] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.post.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ type: "VLOG" }, { category: { slug: "notice" } }],
      },
      include: {
        category: true,
        author: { select: { name: true } },
        _count: { select: { comments: true, reactions: true } },
      },
      orderBy: { publishedAt: "desc" },
      take: 6,
    }),
  ]);

  const pressData = parsePagesConfig(settings?.pagesJson).press;
  const pressMentions = pressData.items;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
          <Newspaper className="w-3.5 h-3.5" />
          {lang === "bn" ? "মিডিয়া আর্কাইভ" : "Press & Media"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {lang === "bn" ? "সংবাদপত্র ও টিভি নিউজ" : "Newspaper & TV News"}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          {lang === "bn" ? pressData.subtitleBn : pressData.subtitleEn}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pressMentions.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col shadow-sm"
          >
            {item.images && item.images.length > 0 && (
              <AutoImageSlider
                images={item.images}
                alt={lang === "bn" ? item.titleBn : item.titleEn}
                aspectClass="aspect-[16/10]"
                lang={lang}
              />
            )}
            <div className="p-6 space-y-2 flex-1 flex flex-col">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--maroon)]">
                <Tv className="w-3.5 h-3.5" />
                {item.outlet}
              </div>
              <h2 className="font-display text-lg font-bold leading-snug flex-1">
                {lang === "bn" ? item.titleBn : item.titleEn}
              </h2>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--saffron)] hover:underline pt-1"
                >
                  {lang === "bn" ? "মূল সংবাদ দেখুন" : "Read Coverage"}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">
            {lang === "bn" ? "সংবাদ ও ভিডিও রিপোর্ট" : "News & Video Reports"}
          </h2>
          <Link
            href="/vlogs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--saffron)] hover:underline"
          >
            {lang === "bn" ? "ভ্লগ থিয়েটার" : "Vlog Theater"}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mediaPosts.map((post) => (
            <PostCard key={post.id} post={post} lang={lang} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PressPage() {
  return (
    <Suspense fallback={<SacredLotusLoader label="সংবাদপত্র ও টিভি নিউজ লোড হচ্ছে..." />}>
      <PressContent />
    </Suspense>
  );
}
