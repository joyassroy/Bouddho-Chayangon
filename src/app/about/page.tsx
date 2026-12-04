import { Suspense } from "react";
import Link from "next/link";
import { Target, Trophy, Sparkles, Network, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { parsePagesConfig } from "@/lib/pages-config";
import { BrandMark, SacredDivider } from "@/components/BrandMark";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function AboutContent() {
  const [lang, settings] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const pages = parsePagesConfig(settings?.pagesJson);
  const { missions, achievements, notableActivities, structureTiers } =
    pages.about;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Intro Hero */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 sacred-pattern flex flex-col md:flex-row items-center gap-8">
        <BrandMark className="w-24 h-24 shrink-0" />
        <div className="space-y-3">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
            {lang === "bn" ? "আমাদের সম্পর্কে • স্থাপিত ২০১৪" : "About Us • ESTD 2014"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {lang === "bn" ? settings?.orgNameBn : settings?.orgNameEn}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            {lang === "bn" ? settings?.aboutBn : settings?.aboutEn}
          </p>
        </div>
      </section>

      {/* 1. লক্ষ্য ও উদ্দেশ্য */}
      <section id="mission" className="scroll-mt-24 space-y-4">
        <div className="flex items-center gap-2">
          <Target className="w-6 h-6 text-[var(--saffron)]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {lang === "bn" ? "লক্ষ্য ও উদ্দেশ্য" : "Mission & Objectives"}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {missions.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2"
            >
              <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
                {lang === "bn" ? m.titleBn : m.titleEn}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? m.descBn : m.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. কৃতিত্ব ও অর্জন */}
      <section id="achievements" className="scroll-mt-24 space-y-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-[var(--saffron)]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {lang === "bn" ? "কৃতিত্ব ও অর্জন" : "Achievements & Milestones"}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {achievements.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-6 space-y-2"
            >
              <h3 className="font-display text-lg font-bold">
                {lang === "bn" ? a.titleBn : a.titleEn}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? a.descBn : a.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. উল্লেখযোগ্য কার্যক্রম */}
      <section id="activities" className="scroll-mt-24 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[var(--saffron)]" />
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {lang === "bn" ? "উল্লেখযোগ্য কার্যক্রম" : "Notable Activities"}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {notableActivities.map((item, i) => (
            <div
              key={item.id}
              className="flex items-start gap-3 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <span className="w-7 h-7 rounded-full bg-[var(--saffron)] text-[var(--saffron-text)] font-bold text-xs flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed">
                {lang === "bn" ? item.textBn : item.textEn}
              </span>
            </div>
          ))}
        </div>
      </section>

      <SacredDivider />

      {/* 4. সাংগঠনিক কাঠামো */}
      <section id="structure" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Network className="w-6 h-6 text-[var(--maroon)]" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {lang === "bn" ? "সাংগঠনিক কাঠামো" : "Organizational Structure"}
            </h2>
          </div>
          <Link
            href="/committee"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--saffron)] hover:underline"
          >
            {lang === "bn" ? "সদস্য ও কমিটি দেখুন" : "View Full Committees"}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {structureTiers.map((node) => (
              <div
                key={node.id}
                className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 space-y-1.5"
              >
                <span className="text-[11px] font-mono font-bold text-[var(--saffron)]">
                  {node.tier}
                </span>
                <h3 className="font-display text-base font-bold">
                  {lang === "bn" ? node.titleBn : node.titleEn}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<SacredLotusLoader />}>
      <AboutContent />
    </Suspense>
  );
}
