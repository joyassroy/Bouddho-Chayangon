import { Suspense } from "react";
import Link from "next/link";
import { Award } from "lucide-react";
import { getServerLang } from "@/lib/i18n";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function HonorsContent({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const [lang, params] = await Promise.all([getServerLang(), searchParams]);
  const year = params.year || "ALL";

  const honorsList = [
    {
      year: "2026",
      titleBn: "যুগপূর্তি ও প্রতিষ্ঠাবার্ষিকী গুণীজন সংবর্ধনা ২০২৬",
      titleEn: "Jubilee & Anniversary Felicitation Ceremony 2026",
      descBn: "শিক্ষা, সমাজসেবা ও বৌদ্ধ সংস্কৃতিতে অবদান রাখা বিশিষ্ট ব্যক্তিবর্গ ও মেধাবৃত্তি বিজয়ীদের সংবর্ধনা।",
      descEn: "Honoring distinguished community contributors and merit scholarship recipients.",
    },
    {
      year: "2025",
      titleBn: "মেধাবৃত্তি ও কৃতি শিক্ষার্থী সম্মাননা ২০২৫",
      titleEn: "Merit Scholarship & Top Scholars Honor 2025",
      descBn: "বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা এবং মেধাবৃত্তি পরীক্ষায় উত্তীর্ণ শিক্ষার্থীদের পুরস্কার ও সনদ প্রদান।",
      descEn: "Awarding crests, certificates, and scholarships to recitation and merit exam winners.",
    },
    {
      year: "2024",
      titleBn: "বৌদ্ধ ছায়াঙ্গন মানবিক ও স্বেচ্ছাসেবী সম্মাননা ২০২৪",
      titleEn: "Humanitarian & Volunteer Recognition 2024",
      descBn: "রক্তদান, চিকিৎসা সহায়তা এবং দুর্যোগ ত্রাণ কার্যক্রমে বিশেষ ভূমিকা রাখা স্বেচ্ছাসেবকদের সম্মাননা।",
      descEn: "Recognizing dedicated volunteers in blood donation, healthcare aid, and disaster relief.",
    },
  ];

  const filtered =
    year === "ALL" ? honorsList : honorsList.filter((h) => h.year === year);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
            <Award className="w-3.5 h-3.5" />
            {lang === "bn" ? "সম্মাননা ও সংবর্ধনা" : "Honors & Felicitation"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
            {lang === "bn" ? "সম্মাননা ও সংবর্ধনা" : "Honors & Felicitation"}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: "ALL", bn: "সব", en: "All" },
            { key: "2026", bn: "২০২৬", en: "2026" },
            { key: "2025", bn: "২০২৫", en: "2025" },
            { key: "2024", bn: "২০২৪", en: "2024" },
          ].map((y) => (
            <Link
              key={y.key}
              href={y.key === "ALL" ? "/honors" : `/honors?year=${y.key}`}
              className={`px-4 py-2 rounded-full text-xs font-semibold border ${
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <article
            key={item.year}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-3 shadow-sm"
          >
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[var(--saffron)] text-[var(--saffron-text)]">
              {item.year}
            </span>
            <h2 className="font-display text-xl font-bold leading-snug">
              {lang === "bn" ? item.titleBn : item.titleEn}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {lang === "bn" ? item.descBn : item.descEn}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function HonorsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  return (
    <Suspense fallback={<SacredLotusLoader />}>
      <HonorsContent searchParams={searchParams} />
    </Suspense>
  );
}
