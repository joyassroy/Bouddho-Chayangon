import { Suspense } from "react";
import Link from "next/link";
import { Newspaper, Tv, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { PostCard } from "@/components/PostCard";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function PressContent() {
  const [lang, mediaPosts] = await Promise.all([
    getServerLang(),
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

  const pressMentions = [
    {
      outlet: "দৈনিক আজাদী (Dainik Azadi)",
      titleBn: "বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাবার্ষিকী, গুণীজন সংবর্ধনা ও আলোচনা সভা",
      titleEn: "Bouddho Chayangon Anniversary, Felicitation & Seminar Coverage",
    },
    {
      outlet: "তথাগত অনলাইন (Tathagata Online)",
      titleBn: "বৌদ্ধ ছায়াঙ্গনের যুগপূর্তি, বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা ও বৈকালিক সংঘদান",
      titleEn: "Jubilee Festival, Vandana-Gatha-Sutta Competition & Sanghadana",
    },
    {
      outlet: "প্রবাস মেলা (Probash Mela) & Daily Morning Today",
      titleBn: "যুবসমাজ ও বৌদ্ধ সংস্কৃতি বিকাশে বৌদ্ধ ছায়াঙ্গনের সাংগঠনিক কার্যক্রম",
      titleEn: "Organizational Initiatives Uniting Youth and Buddhist Heritage",
    },
  ];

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
          {lang === "bn"
            ? "জাতীয় ও আঞ্চলিক সংবাদপত্র, অনলাইন পোর্টাল এবং ভিডিও নিউজে বৌদ্ধ ছায়াঙ্গনের কার্যক্রম।"
            : "Coverage of Bouddho Chayangon in regional and national newspapers, online portals, and video news."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pressMentions.map((item) => (
          <div
            key={item.outlet}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2 shadow-sm"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--maroon)]">
              <Tv className="w-3.5 h-3.5" />
              {item.outlet}
            </div>
            <h2 className="font-display text-lg font-bold leading-snug">
              {lang === "bn" ? item.titleBn : item.titleEn}
            </h2>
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
