import { Suspense } from "react";
import Link from "next/link";
import { Award, HeartPulse, GraduationCap, ArrowRight, GitBranch } from "lucide-react";
import { getServerLang } from "@/lib/i18n";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function BranchesContent() {
  const lang = await getServerLang();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 sacred-pattern space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
          <GitBranch className="w-3.5 h-3.5 text-amber-300" />
          {lang === "bn" ? "শাখা ও উপ-শাখা" : "Branches & Sub-branches"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {lang === "bn"
            ? "বৌদ্ধ ছায়াঙ্গনের শাখা ও মানবিক উপ-শাখাসমূহ"
            : "Branches & Humanitarian Sub-branches"}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-3xl">
          {lang === "bn"
            ? "শিক্ষা, মেধা বিকাশ এবং জরুরি চিকিৎসা ও শিক্ষা সহায়তাকে সুসংগঠিত করতে বৌদ্ধ ছায়াঙ্গনের অধীনে পরিচালিত প্রধান শাখা ও উপ-শাখাসমূহ।"
            : "Specialized council and sub-branches operating under Bouddho Chayangon to advance scholarships, medical relief, and educational support."}
        </p>
      </div>

      {/* Main Branch: মেধাবৃত্তি পরিষদ */}
      <section
        id="scholarship-council"
        className="scroll-mt-24 rounded-3xl border-2 border-[var(--saffron)]/50 bg-[var(--surface)] p-8 space-y-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--saffron)] text-[var(--saffron-text)] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
                {lang === "bn" ? "প্রধান শাখা" : "Primary Branch"}
              </span>
              <h2 className="font-display text-2xl font-bold">
                {lang === "bn"
                  ? "বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ"
                  : "Bouddho Chayangon Merit Scholarship Council"}
              </h2>
            </div>
          </div>
          <Link
            href="/committee#scholarship-committee"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--saffron)]"
          >
            {lang === "bn" ? "কার্যকরী কমিটি দেখুন" : "View Council Committee"}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          {lang === "bn"
            ? "শিক্ষার্থীদের মাঝে ধর্মীয় জ্ঞান, নৈতিকতা ও একাডেমিক উৎকর্ষতা বৃদ্ধির লক্ষ্যে ‘বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ’ প্রতি বছর মেধাবৃত্তি পরীক্ষা, বন্দনা-গাথা-সূত্রপাঠ প্রতিযোগিতা এবং কৃতি শিক্ষার্থী সংবর্ধনা আয়োজন করে।"
            : "The Merit Scholarship Council conducts annual scholarship exams, Pali Vandana-Gatha-Sutta competitions, and honors top-performing students."}
        </p>
      </section>

      {/* Sub-branches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* উপ-শাখা ১: চিকিৎসা সেবা */}
        <section
          id="medical-aid"
          className="scroll-mt-24 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--maroon)] text-white flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[var(--maroon)]">
                {lang === "bn" ? "উপ-শাখা" : "Sub-branch"}
              </span>
              <h2 className="font-display text-xl font-bold">
                {lang === "bn" ? "চিকিৎসা সেবা" : "Medical Aid"}
              </h2>
            </div>
          </div>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {lang === "bn"
              ? "অসচ্ছল ও জরুরি রোগীদের চিকিৎসা ব্যয়ে আর্থিক সহায়তা, স্বেচ্ছায় বিনামূল্যে রক্তদান সমন্বয় এবং স্বাস্থ্যসচেতনতামূলক ক্যাম্প পরিচালনা করা এই উপ-শাখার মূল দায়িত্ব।"
              : "Coordinates financial medical support for patients in need, free voluntary blood donation, and community health camps."}
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--saffron)] hover:underline"
          >
            {lang === "bn" ? "সহায়তার জন্য যোগাযোগ করুন" : "Contact for Support"}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>

        {/* উপ-শাখা ২: শিক্ষা সহায়তা */}
        <section
          id="education-aid"
          className="scroll-mt-24 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--emerald)] text-white flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[var(--emerald)]">
                {lang === "bn" ? "উপ-শাখা" : "Sub-branch"}
              </span>
              <h2 className="font-display text-xl font-bold">
                {lang === "bn" ? "শিক্ষা সহায়তা" : "Education Support"}
              </h2>
            </div>
          </div>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {lang === "bn"
              ? "দরিদ্র ও সুবিধাবঞ্চিত শিক্ষার্থীদের বই, খাতা, শিক্ষা উপকরণ, ভর্তি সহায়তা এবং অনাথ আশ্রমে নিয়মিত শিক্ষা সামগ্রী পৌঁছে দেয় এই উপ-শাখা।"
              : "Provides books, stationery, admission grants, and continuous educational assistance to underserved learners and orphanages."}
          </p>
          <Link
            href="/join"
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--saffron)] hover:underline"
          >
            {lang === "bn" ? "স্বেচ্ছাসেবক হিসেবে যুক্ত হোন" : "Join as Volunteer"}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </div>
    </div>
  );
}

export default function BranchesPage() {
  return (
    <Suspense fallback={<SacredLotusLoader />}>
      <BranchesContent />
    </Suspense>
  );
}
