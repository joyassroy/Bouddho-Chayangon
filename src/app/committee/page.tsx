import { Suspense } from "react";
import Link from "next/link";
import { Award, MapPin, Phone, Droplet, Users, Shield, Sparkles, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { BrandMark, SacredDivider } from "@/components/BrandMark";

async function CommitteeContent() {
  const [lang, allProfiles] = await Promise.all([
    getServerLang(),
    prisma.memberProfile.findMany({
      where: { status: "ACTIVE" },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
      orderBy: [{ committeeOrder: "asc" }, { joinedAt: "asc" }],
    }),
  ]);

  const committeeMembers = allProfiles.filter((m) => m.isCommittee);
  const advisoryAndFounders = committeeMembers.filter(
    (m) =>
      m.designation.includes("প্রতিষ্ঠাতা") ||
      m.designation.includes("মুখপাত্র") ||
      m.designation.includes("উপদেষ্টা") ||
      m.wing.includes("উপদেষ্টা")
  );
  const permanentCommittee = committeeMembers.filter(
    (m) =>
      m.wing.includes("স্থায়ী") ||
      m.designation.includes("স্থায়ী") ||
      m.committeeOrder <= 4
  );
  const scholarshipCommittee = committeeMembers.filter(
    (m) =>
      m.wing.includes("মেধাবৃত্তি") ||
      m.wing.includes("শিক্ষা") ||
      m.designation.includes("শিক্ষা")
  );
  const executiveMain = committeeMembers;

  const renderCard = (
    m: (typeof committeeMembers)[number],
    featured = false
  ) => (
    <article
      key={m.id}
      className={`bc-card rounded-2xl border bg-[var(--surface)] p-5 space-y-3 flex flex-col ${
        featured ? "border-[var(--saffron)] shadow-sm" : "border-[var(--border)]"
      }`}
    >
      <div className="flex items-center gap-3.5">
        {m.user.avatarUrl ? (
          <img
            src={m.user.avatarUrl}
            alt={m.user.name}
            className="w-14 h-14 rounded-2xl object-cover border border-[var(--border)] shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--maroon)] to-[var(--saffron)] text-white flex items-center justify-center font-display text-xl font-bold shrink-0">
            {m.user.name.slice(0, 1)}
          </div>
        )}
        <div className="min-w-0">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--saffron)]/15 text-[var(--saffron)] mb-0.5">
            {lang === "bn" ? m.designation : m.designationEn}
          </span>
          <h3 className="font-display text-lg font-bold truncate">{m.user.name}</h3>
          <div className="text-xs text-[var(--text-muted)] truncate">{m.wing}</div>
        </div>
      </div>

      {m.bio && (
        <p className="text-xs text-[var(--text-muted)] leading-relaxed flex-1">
          {m.bio}
        </p>
      )}

      <div className="pt-2.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
        <span className="font-mono font-semibold text-[var(--text)]">
          {m.memberCode}
        </span>
        <div className="flex items-center gap-2.5">
          {m.upazila && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[var(--saffron)]" />
              {m.upazila}
            </span>
          )}
          {m.bloodGroup && (
            <span className="inline-flex items-center gap-1 text-[var(--maroon)] font-semibold">
              <Droplet className="w-3 h-3" />
              {m.bloodGroup}
            </span>
          )}
          {m.phone && (
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3 h-3 text-[var(--emerald)]" />
              {m.phone}
            </span>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header Banner */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 sacred-pattern flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
            <Shield className="w-3.5 h-3.5 text-amber-300" />
            {lang === "bn" ? "স্থাপিত ২০১৪ • সাংগঠনিক পর্ষদ" : "ESTD 2014 • Committees"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {lang === "bn"
              ? "কমিটি, নেতৃত্ব ও সদস্য তালিকা"
              : "Committees, Leadership & Member Directory"}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            {lang === "bn"
              ? "প্রতিষ্ঠাতা, মুখপাত্র ও উপদেষ্টা পরিষদ, স্থায়ী কমিটি, কার্যকরী কমিটি (বৌদ্ধ ছায়াঙ্গন ও মেধাবৃত্তি পরিষদ) এবং নিবন্ধিত সদস্যদের তালিকা।"
              : "Founders, Spokesperson & Advisory Council, Permanent Committee, Executive Committees, and Active Member Directory."}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 bg-[var(--surface-muted)] px-5 py-4 rounded-2xl border border-[var(--border)]">
          <BrandMark className="w-14 h-14" />
          <div className="text-xs space-y-1">
            <div className="font-bold text-sm">
              {lang === "bn" ? "কমিটি কর্মকর্তা:" : "Officials:"}{" "}
              <span className="text-[var(--saffron)] font-display text-lg">
                {committeeMembers.length}
              </span>
            </div>
            <div className="text-[var(--text-muted)]">
              {lang === "bn" ? "মোট সক্রিয় সদস্য:" : "Active Members:"}{" "}
              {allProfiles.length}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Jump Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { href: "#advisory", bn: "প্রতিষ্ঠাতা ও উপদেষ্টা", en: "Founders & Advisory" },
          { href: "#permanent", bn: "স্থায়ী কমিটি", en: "Permanent Committee" },
          { href: "#executive", bn: "কার্যকরী কমিটি (বৌদ্ধ ছায়াঙ্গন)", en: "Executive Committee" },
          { href: "#scholarship-committee", bn: "মেধাবৃত্তি পরিষদ কমিটি", en: "Scholarship Council" },
          { href: "#guests", bn: "অতিথি ও গুণীজন", en: "Honored Guests" },
          { href: "#directory", bn: "সদস্য তালিকা তথ্য", en: "Member Directory" },
        ].map((j) => (
          <a
            key={j.href}
            href={j.href}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)]"
          >
            {lang === "bn" ? j.bn : j.en}
          </a>
        ))}
      </div>

      {/* 1. প্রতিষ্ঠাতা, মুখপাত্র ও উপদেষ্টা পরিষদ */}
      <section id="advisory" className="scroll-mt-24 space-y-5">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[var(--saffron)]" />
          <h2 className="font-display text-2xl font-bold">
            {lang === "bn"
              ? "প্রতিষ্ঠাতা, মুখপাত্র ও উপদেষ্টা পরিষদ"
              : "Founders, Spokesperson & Advisory Council"}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {advisoryAndFounders.map((m) => renderCard(m, true))}
        </div>
      </section>

      {/* 2. বৌদ্ধ ছায়াঙ্গন স্থায়ী কমিটি */}
      <section id="permanent" className="scroll-mt-24 space-y-5">
        <h2 className="font-display text-2xl font-bold">
          {lang === "bn" ? "বৌদ্ধ ছায়াঙ্গন স্থায়ী কমিটি" : "Permanent Committee"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {permanentCommittee.map((m) => renderCard(m))}
        </div>
      </section>

      {/* 3. কার্যকরী কমিটি — বৌদ্ধ ছায়াঙ্গন */}
      <section id="executive" className="scroll-mt-24 space-y-5">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[var(--maroon)]" />
          <h2 className="font-display text-2xl font-bold">
            {lang === "bn"
              ? "কার্যকরী কমিটি — বৌদ্ধ ছায়াঙ্গন"
              : "Executive Committee — Bouddho Chayangon"}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {executiveMain.map((m) => renderCard(m))}
        </div>
      </section>

      {/* 4. কার্যকরী কমিটি — বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ */}
      <section id="scholarship-committee" className="scroll-mt-24 space-y-5">
        <h2 className="font-display text-2xl font-bold">
          {lang === "bn"
            ? "কার্যকরী কমিটি — বৌদ্ধ ছায়াঙ্গন মেধাবৃত্তি পরিষদ"
            : "Executive Committee — Merit Scholarship Council"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(scholarshipCommittee.length > 0
            ? scholarshipCommittee
            : committeeMembers.slice(0, 3)
          ).map((m) => renderCard(m))}
        </div>
      </section>

      {/* 5. অতিথি ও গুণীজন */}
      <section
        id="guests"
        className="scroll-mt-24 rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-6 sm:p-8 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--saffron)]" />
          <h2 className="font-display text-2xl font-bold">
            {lang === "bn" ? "সম্মানিত অতিথি ও গুণীজন" : "Honored Guests & Patrons"}
          </h2>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {lang === "bn"
            ? "বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাবার্ষিকী, যুগপূর্তি উৎসব ও মেধাবৃত্তি অনুষ্ঠানে অংশগ্রহণকারী পূজনীয় ভিক্ষু সংঘ, শিক্ষাবিদ এবং সামাজিক-সাংস্কৃতিক ব্যক্তিত্বদের প্রতি আমাদের বিনম্র শ্রদ্ধা। আসন্ন ও পূর্ববর্তী সংবর্ধিত অতিথিদের বিবরণ দেখতে সম্মাননা ও সংবর্ধনা পাতায় ভিজিট করুন।"
            : "We honor the Venerable Bhikkhu Sangha, educators, and community patrons who grace our anniversaries and scholarship ceremonies."}
        </p>
        <Link
          href="/honors"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--saffron)] hover:underline"
        >
          {lang === "bn" ? "সম্মাননা ও সংবর্ধনা দেখুন" : "View Honors & Felicitation"}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <SacredDivider />

      {/* 6. সদস্য তালিকা তথ্য (Directory Table) */}
      <section id="directory" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">
              {lang === "bn" ? "সদস্য তালিকা তথ্য" : "Member Directory"}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {lang === "bn"
                ? "বৌদ্ধ ছায়াঙ্গনের নিবন্ধিত ও সক্রিয় সদস্যবৃন্দ (অ্যাডমিন প্যানেল থেকে নিয়ন্ত্রিত)"
                : "Registered active members of Bouddho Chayangon"}
            </p>
          </div>
          <Link
            href="/join"
            className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]"
          >
            {lang === "bn" ? "নতুন সদস্য আবেদন" : "Join as Member"}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:hidden">
          {allProfiles.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{p.user.name}</span>
                <span className="font-mono text-[11px] font-semibold text-[var(--saffron)]">
                  {p.memberCode}
                </span>
              </div>
              <div className="text-xs font-medium text-[var(--maroon)]">
                {lang === "bn" ? p.designation : p.designationEn} • {p.wing}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>{p.upazila || p.district || "চট্টগ্রাম"}</span>
                {p.bloodGroup && (
                  <span className="font-bold text-[var(--maroon)]">
                    {p.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--surface-muted)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="p-3.5">{lang === "bn" ? "আইডি" : "ID"}</th>
                <th className="p-3.5">{lang === "bn" ? "নাম" : "Name"}</th>
                <th className="p-3.5">{lang === "bn" ? "পদবি" : "Designation"}</th>
                <th className="p-3.5">{lang === "bn" ? "বিভাগ" : "Wing"}</th>
                <th className="p-3.5">{lang === "bn" ? "অঞ্চল" : "Area"}</th>
                <th className="p-3.5">{lang === "bn" ? "রক্ত" : "Blood"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {allProfiles.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--surface-muted)]/40">
                  <td className="p-3.5 font-mono text-xs font-semibold text-[var(--saffron)]">
                    {p.memberCode}
                  </td>
                  <td className="p-3.5 font-semibold">{p.user.name}</td>
                  <td className="p-3.5 text-xs">
                    {lang === "bn" ? p.designation : p.designationEn}
                  </td>
                  <td className="p-3.5 text-xs text-[var(--text-muted)]">{p.wing}</td>
                  <td className="p-3.5 text-xs text-[var(--text-muted)]">
                    {p.upazila || p.district || "চট্টগ্রাম"}
                  </td>
                  <td className="p-3.5 text-xs font-bold text-[var(--maroon)]">
                    {p.bloodGroup || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function CommitteePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          কমিটি ও সদস্য তালিকা লোড হচ্ছে...
        </div>
      }
    >
      <CommitteeContent />
    </Suspense>
  );
}
