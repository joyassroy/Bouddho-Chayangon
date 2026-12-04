import { Suspense } from "react";
import Link from "next/link";
import { Award, MapPin, Phone, Droplet, Users, ArrowRight, Shield } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { BrandMark, SacredDivider } from "@/components/BrandMark";

async function CommitteeContent() {
  const [lang, committeeMembers, activeCount] = await Promise.all([
    getServerLang(),
    prisma.memberProfile.findMany({
      where: { isCommittee: true, status: "ACTIVE" },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
      orderBy: [{ committeeOrder: "asc" }, { joinedAt: "asc" }],
    }),
    prisma.memberProfile.count({ where: { status: "ACTIVE" } }),
  ]);

  const topLeaders = committeeMembers.slice(0, 3);
  const otherOfficials = committeeMembers.slice(3);

  const wings = [
    {
      bn: "কেন্দ্রীয় নির্বাহী পর্ষদ",
      en: "Central Executive Council",
      descBn: "সংগঠনের নীতি নির্ধারণ, বার্ষিক পরিকল্পনা ও সমন্বয়।",
      descEn: "Policy direction, annual planning, and organizational coordination.",
    },
    {
      bn: "সাংস্কৃতিক ও ধর্মীয় বিভাগ",
      en: "Cultural & Dhamma Wing",
      descBn: "বৈকালিক সংঘদান, বুদ্ধপূজা ও ঐতিহ্যবাহী সাংস্কৃতিক অনুষ্ঠান আয়োজন।",
      descEn: "Sanghadana ceremonies, Buddha Puja, and cultural showcases.",
    },
    {
      bn: "শিক্ষা ও প্রতিযোগিতা বিভাগ",
      en: "Education & Contests Wing",
      descBn: "বন্দনা, গাথা, সূত্রপাঠ প্রতিযোগিতা এবং মেধাবৃত্তি পরীক্ষা পরিচালনা।",
      descEn: "Vandana, Gatha & Sutta recitation contests and merit scholarships.",
    },
    {
      bn: "প্রচার ও মিডিয়া (ভ্লগ) বিভাগ",
      en: "Media & Vlog Wing",
      descBn: "ফেসবুক পেজ, অনুষ্ঠান ডকুমেন্টারি ও ভিডিও ভ্লগ প্রকাশনা।",
      descEn: "Facebook outreach, event documentaries, and video vlogs.",
    },
    {
      bn: "সমাজকল্যাণ ও রক্তদান বিভাগ",
      en: "Social Welfare & Blood Wing",
      descBn: "শীতবস্ত্র বিতরণ, শিক্ষা উপকরণ সহায়তা ও জরুরি রক্তদান সমন্বয়।",
      descEn: "Winter relief drives, educational aid, and emergency blood support.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header Banner */}
      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 sacred-pattern flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
            <Shield className="w-3.5 h-3.5 text-amber-300" />
            {lang === "bn" ? "প্রতিষ্ঠিত ২০১৪ • চট্টগ্রাম" : "Established 2014 • Chattogram"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {lang === "bn"
              ? "কার্যনির্বাহী পর্ষদ ও নেতৃত্ব"
              : "Executive Committee & Leadership"}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            {lang === "bn"
              ? "বৌদ্ধ ছায়াঙ্গনের প্রতিষ্ঠাতা, সভাপতি, সহ-সভাপতি, সাধারণ সম্পাদক ও বিভিন্ন বিভাগের দায়িত্বপ্রাপ্ত কর্মকর্তাবৃন্দ—যাঁদের নেতৃত্বে সংগঠনটি ধর্মীয়, সামাজিক ও সাংস্কৃতিক কার্যক্রম পরিচালনা করে।"
              : "Meet the Founder, President, Vice Presidents, General Secretary, and Wing Secretaries guiding Bouddho Chayangon's religious, social, and cultural mission."}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 bg-[var(--surface-muted)] px-5 py-4 rounded-2xl border border-[var(--border)]">
          <BrandMark className="w-14 h-14" />
          <div className="text-xs space-y-1">
            <div className="font-bold text-sm">
              {lang === "bn" ? "পর্ষদ সদস্য" : "Committee Officials"}:{" "}
              <span className="text-[var(--saffron)] font-display text-lg">
                {committeeMembers.length}
              </span>
            </div>
            <div className="text-[var(--text-muted)]">
              {lang === "bn" ? "মোট সক্রিয় প্রোফাইল:" : "Active Profiles:"}{" "}
              {activeCount}
            </div>
          </div>
        </div>
      </section>

      {/* Top Leadership Spotlight (Chairman / President / Vice President) */}
      {topLeaders.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--saffron)]" />
            <h2 className="font-display text-2xl font-bold">
              {lang === "bn" ? "শীর্ষ নেতৃত্ব" : "Top Leadership"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topLeaders.map((m, index) => (
              <article
                key={m.id}
                className={`bc-card rounded-3xl border overflow-hidden flex flex-col bg-[var(--surface)] shadow-sm ${
                  index === 0
                    ? "border-[var(--saffron)] ring-1 ring-[var(--saffron)]/30"
                    : "border-[var(--border)]"
                }`}
              >
                <div className="h-2 bg-gradient-to-r from-[var(--maroon)] via-[var(--saffron)] to-[var(--maroon)]" />
                <div className="p-6 space-y-4 flex-1 flex flex-col">
                  <div className="flex items-center gap-4">
                    {m.user.avatarUrl ? (
                      <img
                        src={m.user.avatarUrl}
                        alt={m.user.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-[var(--border)] shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--maroon)] to-[var(--saffron)] text-white flex items-center justify-center font-display text-2xl font-bold shadow shrink-0">
                        {m.user.name.slice(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--saffron)]/15 text-[var(--saffron)] mb-1">
                        {lang === "bn" ? m.designation : m.designationEn}
                      </span>
                      <h3 className="font-display text-xl font-bold leading-snug truncate">
                        {m.user.name}
                      </h3>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {m.wing}
                      </div>
                    </div>
                  </div>

                  {m.bio && (
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1">
                      {m.bio}
                    </p>
                  )}

                  <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                    <span className="font-mono font-semibold text-[var(--text)]">
                      {m.memberCode}
                    </span>
                    {m.upazila && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[var(--saffron)]" />
                        {m.upazila}
                      </span>
                    )}
                    {m.bloodGroup && (
                      <span className="inline-flex items-center gap-1 text-[var(--maroon)] font-semibold">
                        <Droplet className="w-3.5 h-3.5" />
                        {m.bloodGroup}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Full Committee Directory */}
      {otherOfficials.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--maroon)]" />
            <h2 className="font-display text-2xl font-bold">
              {lang === "bn"
                ? "সম্পাদকমণ্ডলী ও নির্বাহী সদস্যবৃন্দ"
                : "Secretaries & Executive Members"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {otherOfficials.map((m) => (
              <article
                key={m.id}
                className="bc-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 flex flex-col"
              >
                <div className="flex items-center gap-3.5">
                  {m.user.avatarUrl ? (
                    <img
                      src={m.user.avatarUrl}
                      alt={m.user.name}
                      className="w-12 h-12 rounded-xl object-cover border border-[var(--border)] shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--maroon)] flex items-center justify-center font-display text-xl font-bold shrink-0">
                      {m.user.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--saffron)]">
                      {lang === "bn" ? m.designation : m.designationEn}
                    </div>
                    <h3 className="font-display text-lg font-bold truncate">
                      {m.user.name}
                    </h3>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {m.wing}
                    </div>
                  </div>
                </div>

                {m.bio && (
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed flex-1">
                    {m.bio}
                  </p>
                )}

                <div className="pt-2.5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span className="font-mono">{m.memberCode}</span>
                  <div className="flex items-center gap-2.5">
                    {m.upazila && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[var(--saffron)]" />
                        {m.upazila}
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
            ))}
          </div>
        </section>
      )}

      <SacredDivider />

      {/* Organizational Wings */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            {lang === "bn" ? "সাংগঠনিক বিভাগসমূহ" : "Organizational Wings"}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {lang === "bn"
              ? "বৌদ্ধ ছায়াঙ্গনের প্রতিটি কার্যক্রম সুশৃঙ্খলভাবে পরিচালনার জন্য নিবেদিত বিভাগসমূহ।"
              : "Dedicated departments coordinating every initiative of Bouddho Chayangon."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {wings.map((w) => (
            <div
              key={w.en}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-5 space-y-1.5"
            >
              <h3 className="font-display text-base font-bold text-[var(--maroon)]">
                {lang === "bn" ? w.bn : w.en}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? w.descBn : w.descEn}
              </p>
            </div>
          ))}

          <div className="rounded-2xl border border-[var(--saffron)]/40 bg-[var(--surface)] p-5 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="font-display text-base font-bold">
                {lang === "bn" ? "আপনিও যুক্ত হতে চান?" : "Want to Contribute?"}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {lang === "bn"
                  ? "আপনার পছন্দের বিভাগে সদস্য হিসেবে আবেদন করুন।"
                  : "Apply to join your preferred wing through our recruitment portal."}
              </p>
            </div>
            <Link
              href="/join"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--saffron)] hover:underline"
            >
              {lang === "bn" ? "সদস্য আবেদন করুন" : "Apply Now"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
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
          কার্যনির্বাহী পর্ষদ লোড হচ্ছে...
        </div>
      }
    >
      <CommitteeContent />
    </Suspense>
  );
}
