import { Suspense } from "react";
import Link from "next/link";
import { Target, Trophy, Sparkles, Network, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { BrandMark, SacredDivider } from "@/components/BrandMark";

async function AboutContent() {
  const [lang, settings] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const notableActivities = [
    {
      bn: "বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি প্রতিযোগিতার আয়োজন।",
      en: "Organizing Bouddho Chayangon Merit Scholarship examinations.",
    },
    {
      bn: "গরীব ও সুবিধাবঞ্চিত শিক্ষার্থীদের শিক্ষা সামগ্রী ও শিক্ষা সহায়তা বিতরণ।",
      en: "Providing school supplies and scholarships to underprivileged students.",
    },
    {
      bn: "চিকিৎসা সেবায় আর্থিক ও কায়িক সহায়তা এবং বিনামূল্যে রক্তদান।",
      en: "Financial & physical medical aid and voluntary blood donation.",
    },
    {
      bn: "বুদ্ধ পূর্ণিমা, মধু পূর্ণিমা ও প্রবারণা পূর্ণিমাসহ বৌদ্ধ ধর্মীয় সকল উৎসব পালন।",
      en: "Celebrating Buddha Purnima, Madhu Purnima, Prabarana Purnima & Dhamma events.",
    },
    {
      bn: "অনাথ আশ্রমে শিক্ষাউপকরণ ও খাদ্য সামগ্রী বিতরণ।",
      en: "Distributing food and educational materials to orphanages.",
    },
    {
      bn: "দুর্যোগপূর্ণ পরিস্থিতিতে ক্ষতিগ্রস্ত পরিবারের মাঝে ব্যবহার্য ও খাদ্য সামগ্রী বিতরণ।",
      en: "Emergency relief and food aid during natural disasters.",
    },
    {
      bn: "বৃক্ষরোপণ ও বিভিন্ন সামাজিক ও মানবিক কর্মসূচি পরিচালনা।",
      en: "Tree plantation and community social welfare initiatives.",
    },
    {
      bn: "বিভিন্ন বিহার, সর্বোচ্চ বৌদ্ধ ভিক্ষু সংগঠন ও জাতীয় বৌদ্ধ সংগঠনের আয়োজনে স্বেচ্ছাসেবকের দায়িত্ব পালন।",
      en: "Volunteering at monasteries, Sangha councils, and national Buddhist programs.",
    },
  ];

  const achievements = [
    {
      titleBn: "যুগপূর্তি ও প্রতিষ্ঠাবার্ষিকী সফলতা (২০১৪–২০২৬)",
      titleEn: "Milestone Anniversaries & Jubilee Celebrations (2014–2026)",
      descBn: "এক দশকেরও বেশি সময় ধরে চট্টগ্রাম ও সারাদেশের বৌদ্ধ যুবসমাজকে ঐক্যবদ্ধ করে ধর্মীয় ও মানবিক কার্যক্রম পরিচালনা।",
      descEn: "Over a decade of uniting Buddhist youth in Chattogram through religious, educational, and humanitarian service.",
    },
    {
      titleBn: `${settings?.statsScholarships ?? 165}+ মেধাবৃত্তি ও সংবর্ধনা`,
      titleEn: `${settings?.statsScholarships ?? 165}+ Merit Scholarships & Honors`,
      descBn: "প্রতি বছর মেধাবৃত্তি পরীক্ষার মাধ্যমে কৃতী শিক্ষার্থীদের বৃত্তি, সনদ ও ক্রেস্ট প্রদান।",
      descEn: "Annual merit scholarship awards, certificates, and honors for bright learners.",
    },
    {
      titleBn: `${settings?.statsWelfare ?? 68}+ মানবিক ও রক্তদান কর্মসূচি`,
      titleEn: `${settings?.statsWelfare ?? 68}+ Welfare & Blood Donation Drives`,
      descBn: "শীতবস্ত্র বিতরণ, চিকিৎসা সহায়তা, দুর্যোগ ত্রাণ ও জরুরি রক্তদান নেটওয়ার্ক পরিচালনা।",
      descEn: "Active disaster relief, healthcare support, winter drives, and blood donor network.",
    },
  ];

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
          {[
            {
              bn: "বৌদ্ধ ধর্মের প্রচার ও নৈতিক চর্চা",
              en: "Dhamma Propagation & Ethics",
              dBn: "ত্রিপিটকের মূল বাণী, মৈত্রী, করুণা ও অহিংসার আদর্শ সমাজে ছড়িয়ে দেওয়া।",
              dEn: "Spreading the Buddha's teachings of Metta, compassion, and ethical living.",
            },
            {
              bn: "যুবসমাজকে ঐক্যবদ্ধ ও দক্ষ করা",
              en: "Youth Unity & Empowerment",
              dBn: "বৌদ্ধ তরুণ-তরুণীদের শিক্ষা, সংস্কৃতি ও নেতৃত্ব বিকাশে সংঘবদ্ধ করা।",
              dEn: "Organizing Buddhist youth for education, heritage preservation, and leadership.",
            },
            {
              bn: "মানবকল্যাণ ও আর্তসেবা",
              en: "Humanitarian Service",
              dBn: "চিকিৎসা সহায়তা, রক্তদান, শিক্ষা বৃত্তি ও দুর্যোগ মোকাবেলায় পাশে দাঁড়ানো।",
              dEn: "Standing beside vulnerable communities with medical aid, blood drives, and scholarships.",
            },
          ].map((m) => (
            <div
              key={m.en}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-2"
            >
              <h3 className="font-display text-lg font-bold text-[var(--maroon)]">
                {lang === "bn" ? m.bn : m.en}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? m.dBn : m.dEn}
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
              key={a.titleEn}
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
              key={item.en}
              className="flex items-start gap-3 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <span className="w-7 h-7 rounded-full bg-[var(--saffron)] text-[var(--saffron-text)] font-bold text-xs flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed">
                {lang === "bn" ? item.bn : item.en}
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
            {[
              {
                tier: "Tier 1",
                bn: "প্রতিষ্ঠাতা, মুখপাত্র ও উপদেষ্টা পরিষদ",
                en: "Founders, Spokesperson & Advisory Council",
              },
              {
                tier: "Tier 2",
                bn: "বৌদ্ধ ছায়াঙ্গন স্থায়ী কমিটি",
                en: "Permanent Committee",
              },
              {
                tier: "Tier 3",
                bn: "কার্যকরী কমিটি (মূল সংগঠন ও মেধাবৃত্তি পরিষদ)",
                en: "Executive Committees (Main & Scholarship Council)",
              },
              {
                tier: "Tier 4",
                bn: "শাখা ও উপ-শাখা (চিকিৎসা সেবা ও শিক্ষা সহায়তা)",
                en: "Branches & Sub-branches (Medical & Education Aid)",
              },
            ].map((node) => (
              <div
                key={node.tier}
                className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 space-y-1.5"
              >
                <span className="text-[11px] font-mono font-bold text-[var(--saffron)]">
                  {node.tier}
                </span>
                <h3 className="font-display text-base font-bold">
                  {lang === "bn" ? node.bn : node.en}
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
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          লোড হচ্ছে...
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
