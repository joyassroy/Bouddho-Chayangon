import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getServerLang, t } from "@/lib/i18n";
import { VlogTheaterClient } from "@/components/VlogTheaterClient";

async function VlogsContent() {
  const [lang, vlogs] = await Promise.all([
    getServerLang(),
    prisma.post.findMany({
      where: { type: "VLOG", status: "PUBLISHED" },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
    }),
  ]);
  const labels = t(lang);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
          {lang === "bn" ? "ডকুমেন্টারি ও অনুষ্ঠান ভ্লগ" : "Video Archive"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          {labels.navVlogs}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {lang === "bn"
            ? "আমাদের ফেসবুক পেজ ও অনুষ্ঠানের সকল ভিডিও ভ্লগ একসাথে দেখুন।"
            : "Watch all event documentaries, monastery tours, and Facebook vlogs in one theater."}
        </p>
      </div>

      <VlogTheaterClient
        lang={lang}
        vlogs={vlogs.map((v) => ({
          id: v.id,
          slug: v.slug,
          titleBn: v.titleBn,
          titleEn: v.titleEn,
          excerptBn: v.excerptBn,
          excerptEn: v.excerptEn,
          coverImage: v.coverImage,
          videoUrl: v.videoUrl,
          embedType: v.embedType,
          seriesName: v.seriesName,
          duration: v.duration,
          fbSourceUrl: v.fbSourceUrl,
          viewCount: v.viewCount,
          publishedAt: v.publishedAt.toISOString(),
        }))}
      />
    </div>
  );
}

export default function VlogsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          ভ্লগ থিয়েটার লোড হচ্ছে...
        </div>
      }
    >
      <VlogsContent />
    </Suspense>
  );
}
