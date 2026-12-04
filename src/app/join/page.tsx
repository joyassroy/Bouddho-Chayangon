import { Suspense } from "react";
import { Calendar, Lock, Sparkles, CheckCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { formatDateBn } from "@/lib/utils";
import { DynamicRecruitmentForm } from "@/components/DynamicRecruitmentForm";

async function JoinContent() {
  const [lang, user, campaign] = await Promise.all([
    getServerLang(),
    getSessionUser(),
    prisma.recruitmentCampaign.findFirst({
      include: {
        fields: {
          where: { isActive: true },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!campaign) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-[var(--text-muted)]">
        {lang === "bn"
          ? "কোনো সদস্য সংগ্রহ কার্যক্রম পাওয়া যায়নি।"
          : "No recruitment campaign configured."}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Card */}
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10 space-y-4 sacred-pattern">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold text-white ${
              campaign.isOpen ? "bg-[var(--emerald)]" : "bg-[var(--maroon)]"
            }`}
          >
            {campaign.isOpen ? (
              <Sparkles className="w-3.5 h-3.5" />
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
            {campaign.isOpen
              ? lang === "bn"
                ? "আবেদন গ্রহণ চলছে"
                : "Applications Open"
              : lang === "bn"
                ? "আবেদন বন্ধ রয়েছে"
                : "Applications Closed"}
          </span>
          {campaign.endsAt && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <Calendar className="w-3.5 h-3.5 text-[var(--saffron)]" />
              {lang === "bn" ? "শেষ তারিখ:" : "Deadline:"}{" "}
              {formatDateBn(campaign.endsAt, lang)}
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {lang === "bn" ? campaign.titleBn : campaign.titleEn}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-3xl leading-relaxed">
          {lang === "bn" ? campaign.descriptionBn : campaign.descriptionEn}
        </p>
      </div>

      {campaign.isOpen ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Guidelines Sidebar */}
          <aside className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-[var(--saffron)]" />
              {lang === "bn" ? "আবেদনের নির্দেশনা" : "Guidelines"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] whitespace-pre-line leading-relaxed">
              {lang === "bn" ? campaign.guidelinesBn : campaign.guidelinesEn}
            </p>
          </aside>

          {/* Dynamic Admin-Configured Form */}
          <div className="lg:col-span-8">
            <DynamicRecruitmentForm
              lang={lang}
              fields={campaign.fields}
              defaultName={user?.name || ""}
              defaultEmail={user?.email || ""}
              defaultPhone={user?.profile?.phone || ""}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-3">
          <Lock className="w-10 h-10 text-[var(--maroon)] mx-auto" />
          <h2 className="font-display text-xl font-bold">
            {lang === "bn"
              ? "সদস্য সংগ্রহ সাময়িকভাবে বন্ধ রয়েছে"
              : "Recruitment Temporarily Closed"}
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-xl mx-auto">
            {lang === "bn" ? campaign.closedNoticeBn : campaign.closedNoticeEn}
          </p>
        </div>
      )}
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          আবেদন ফরম লোড হচ্ছে...
        </div>
      }
    >
      <JoinContent />
    </Suspense>
  );
}
