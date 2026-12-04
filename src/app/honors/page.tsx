import { Suspense } from "react";
import Link from "next/link";
import { Award } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { parsePagesConfig } from "@/lib/pages-config";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function HonorsContent({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const [lang, params, settings] = await Promise.all([
    getServerLang(),
    searchParams,
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);
  const year = params.year || "ALL";
  const honorsData = parsePagesConfig(settings?.pagesJson).honors;
  const honorsList = honorsData.items;

  const uniqueYears = Array.from(new Set(honorsList.map((h) => h.year))).sort(
    (a, b) => b.localeCompare(a)
  );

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
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === "bn" ? honorsData.subtitleBn : honorsData.subtitleEn}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/honors"
            className={`px-4 py-2 rounded-full text-xs font-semibold border ${
              year === "ALL"
                ? "bg-[var(--maroon)] text-white border-transparent"
                : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
            }`}
          >
            {lang === "bn" ? "সব" : "All"}
          </Link>
          {uniqueYears.map((y) => (
            <Link
              key={y}
              href={`/honors?year=${y}`}
              className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                year === y
                  ? "bg-[var(--maroon)] text-white border-transparent"
                  : "bg-[var(--surface)] border-[var(--border)] hover:border-[var(--saffron)]"
              }`}
            >
              {y}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col shadow-sm"
          >
            {item.images && item.images.length > 0 && (
              <AutoImageSlider
                images={item.images}
                alt={lang === "bn" ? item.titleBn : item.titleEn}
                aspectClass="aspect-[16/10]"
                lang={lang}
              />
            )}
            <div className="p-6 space-y-3 flex-1">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[var(--saffron)] text-[var(--saffron-text)]">
                {item.year}
              </span>
              <h2 className="font-display text-xl font-bold leading-snug">
                {lang === "bn" ? item.titleBn : item.titleEn}
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? item.descBn : item.descEn}
              </p>
            </div>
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
