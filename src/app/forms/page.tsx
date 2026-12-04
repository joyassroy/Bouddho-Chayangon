import { Suspense } from "react";
import Link from "next/link";
import { FileText, UserPlus, Ticket, HeartHandshake, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function FormsContent() {
  const [lang, campaign] = await Promise.all([
    getServerLang(),
    prisma.recruitmentCampaign.findFirst({
      select: { isOpen: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const forms = [
    {
      href: "/join",
      icon: <UserPlus className="w-6 h-6 text-[var(--saffron)]" />,
      badge: campaign?.isOpen ? "OPEN" : "CLOSED",
      titleBn: "নবাগত সদস্য/সদস্যা অন্তর্ভুক্তি ফরম",
      titleEn: "New Member Enrollment Form",
      descBn:
        "বৌদ্ধ ছায়াঙ্গনের নতুন সদস্য হিসেবে যুক্ত হতে আপনার তথ্য, অটো-KB ছবি ও প্রয়োজনীয় বিবরণ জমা দিন।",
      descEn:
        "Complete the official online form with auto-KB compressed photo upload to join Bouddho Chayangon.",
    },
    {
      href: "/events",
      icon: <Ticket className="w-6 h-6 text-[var(--maroon)]" />,
      badge: lang === "bn" ? "সক্রিয়" : "ACTIVE",
      titleBn: "প্রতিযোগিতা ও অনুষ্ঠান নিবন্ধন ফরম",
      titleEn: "Competition & Event Registration",
      descBn:
        "বন্দনা, গাথা ও সূত্রপাঠ প্রতিযোগিতা, মেধাবৃত্তি এবং প্রতিষ্ঠাবার্ষিকী অনুষ্ঠানে অংশগ্রহণের নিবন্ধন ও টিকিট।",
      descEn:
        "Register online for recitation contests, scholarship exams, and annual celebrations.",
    },
    {
      href: "/contact",
      icon: <HeartHandshake className="w-6 h-6 text-[var(--emerald)]" />,
      badge: lang === "bn" ? "সহায়তা" : "SUPPORT",
      titleBn: "চিকিৎসা ও শিক্ষা সহায়তা আবেদন যোগাযোগ",
      titleEn: "Medical & Education Aid Inquiry",
      descBn:
        "বৌদ্ধ ছায়াঙ্গনের চিকিৎসা সেবা ও শিক্ষা সহায়তা উপ-শাখার সাথে যোগাযোগের সরাসরি মাধ্যম।",
      descEn:
        "Reach out to our Medical Aid and Education Support sub-branches for assistance.",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
          <FileText className="w-3.5 h-3.5" />
          {lang === "bn" ? "অনলাইন ফরম" : "Online Forms"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          {lang === "bn" ? "ফরমসমূহ" : "Forms & Applications"}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {forms.map((f) => (
          <div
            key={f.href}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between space-y-4 shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[var(--surface-muted)] flex items-center justify-center">
                  {f.icon}
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-muted)] border border-[var(--border)]">
                  {f.badge}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold">
                {lang === "bn" ? f.titleBn : f.titleEn}
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? f.descBn : f.descEn}
              </p>
            </div>
            <Link
              href={f.href}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--saffron)] hover:underline"
            >
              {lang === "bn" ? "ফরম খুলুন" : "Open Form"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FormsPage() {
  return (
    <Suspense fallback={<SacredLotusLoader />}>
      <FormsContent />
    </Suspense>
  );
}
