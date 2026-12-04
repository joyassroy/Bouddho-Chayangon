import { Suspense } from "react";
import Link from "next/link";
import { Bell, Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { formatDateBn } from "@/lib/utils";
import { parseImageList } from "@/lib/nav-config";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function NoticesContent() {
  const [lang, settings, notices] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.post.findMany({
      where: { status: "PUBLISHED", type: "NOTICE" },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
    }),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--maroon)]">
          <Bell className="w-3.5 h-3.5" />
          {lang === "bn" ? "অফিশিয়াল ঘোষণা" : "Official Announcements"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          {lang === "bn" ? "নোটিশ বোর্ড" : "Notice Board"}
        </h1>
      </div>

      {settings && (
        <div className="rounded-2xl border border-[var(--saffron)]/50 bg-[var(--saffron)]/10 p-5 text-sm font-medium">
          <strong className="text-[var(--maroon)] mr-2">
            {lang === "bn" ? "সর্বশেষ:" : "Latest:"}
          </strong>
          {lang === "bn" ? settings.noticeTickerBn : settings.noticeTickerEn}
        </div>
      )}

      <div className="space-y-4">
        {notices.map((n) => {
          const noticeImages = parseImageList(n.coverImage, n.imagesJson);
          return (
            <article
              key={n.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-sm hover:border-[var(--saffron)] transition-colors"
            >
              {noticeImages.length > 0 && (
                <AutoImageSlider
                  images={noticeImages}
                  alt={lang === "bn" ? n.titleBn : n.titleEn}
                  href={`/posts/${n.slug}`}
                  aspectClass="aspect-[16/7]"
                  lang={lang}
                />
              )}
              <div className="p-6 space-y-2">
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <Calendar className="w-3.5 h-3.5 text-[var(--saffron)]" />
                  <span>{formatDateBn(n.publishedAt, lang)}</span>
                </div>
                <Link href={`/posts/${n.slug}`}>
                  <h2 className="font-display text-xl font-bold hover:text-[var(--saffron)] transition-colors">
                    {lang === "bn" ? n.titleBn : n.titleEn}
                  </h2>
                </Link>
                <p className="text-sm text-[var(--text-muted)]">
                  {lang === "bn" ? n.excerptBn : n.excerptEn}
                </p>
                <div>
                  <Link
                    href={`/posts/${n.slug}`}
                    className="text-xs font-bold text-[var(--saffron)] hover:underline"
                  >
                    {lang === "bn" ? "সম্পূর্ণ নোটিশ পড়ুন →" : "Read Notice →"}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function NoticesPage() {
  return (
    <Suspense fallback={<SacredLotusLoader label="নোটিশ বোর্ড লোড হচ্ছে..." />}>
      <NoticesContent />
    </Suspense>
  );
}
