import { Suspense } from "react";
import Link from "next/link";
import { Award, HeartPulse, GraduationCap, ArrowRight, GitBranch } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { parsePagesConfig } from "@/lib/pages-config";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function BranchesContent() {
  const [lang, settings] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const brContent = parsePagesConfig(settings?.pagesJson).branches;
  const visibleItems = brContent.items.filter((b) => b.isVisible);
  const mainBranches = visibleItems.filter((b) => b.kind === "BRANCH");
  const subBranches = visibleItems.filter((b) => b.kind !== "BRANCH");

  const renderIcon = (anchorId: string, kind: string) => {
    if (anchorId.includes("medical")) {
      return (
        <div className="w-11 h-11 rounded-2xl bg-[var(--maroon)] text-white flex items-center justify-center shrink-0">
          <HeartPulse className="w-5 h-5" />
        </div>
      );
    }
    if (anchorId.includes("education")) {
      return (
        <div className="w-11 h-11 rounded-2xl bg-[var(--emerald)] text-white flex items-center justify-center shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
          kind === "BRANCH"
            ? "bg-[var(--saffron)] text-[var(--saffron-text)]"
            : "bg-[var(--maroon)] text-white"
        }`}
      >
        <Award className="w-6 h-6" />
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 sacred-pattern space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
          <GitBranch className="w-3.5 h-3.5 text-amber-300" />
          {lang === "bn" ? brContent.badgeBn : brContent.badgeEn}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {lang === "bn" ? brContent.titleBn : brContent.titleEn}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-3xl">
          {lang === "bn" ? brContent.subtitleBn : brContent.subtitleEn}
        </p>
      </div>

      {/* Main Branches */}
      {mainBranches.map((item) => (
        <section
          key={item.id}
          id={item.anchorId}
          className="scroll-mt-24 rounded-3xl border-2 border-[var(--saffron)]/50 bg-[var(--surface)] overflow-hidden shadow-sm"
        >
          {item.images && item.images.length > 0 && (
            <AutoImageSlider
              images={item.images}
              alt={lang === "bn" ? item.titleBn : item.titleEn}
              aspectClass="aspect-[16/7]"
              lang={lang}
            />
          )}
          <div className="p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {renderIcon(item.anchorId, item.kind)}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
                    {lang === "bn" ? item.badgeBn : item.badgeEn}
                  </span>
                  <h2 className="font-display text-2xl font-bold">
                    {lang === "bn" ? item.titleBn : item.titleEn}
                  </h2>
                </div>
              </div>
              {item.ctaHref && (
                <Link
                  href={item.ctaHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--saffron)]"
                >
                  {lang === "bn" ? item.ctaLabelBn : item.ctaLabelEn}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              {lang === "bn" ? item.descBn : item.descEn}
            </p>
          </div>
        </section>
      ))}

      {/* Sub-branches */}
      {subBranches.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subBranches.map((item) => (
            <section
              key={item.id}
              id={item.anchorId}
              className="scroll-mt-24 rounded-3xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col"
            >
              {item.images && item.images.length > 0 && (
                <AutoImageSlider
                  images={item.images}
                  alt={lang === "bn" ? item.titleBn : item.titleEn}
                  aspectClass="aspect-[16/9]"
                  lang={lang}
                />
              )}
              <div className="p-7 space-y-4 flex-1 flex flex-col">
                <div className="flex items-center gap-3">
                  {renderIcon(item.anchorId, item.kind)}
                  <div>
                    <span className="text-xs font-bold text-[var(--maroon)]">
                      {lang === "bn" ? item.badgeBn : item.badgeEn}
                    </span>
                    <h2 className="font-display text-xl font-bold">
                      {lang === "bn" ? item.titleBn : item.titleEn}
                    </h2>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed flex-1">
                  {lang === "bn" ? item.descBn : item.descEn}
                </p>
                {item.ctaHref && (
                  <Link
                    href={item.ctaHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--saffron)] hover:underline"
                  >
                    {lang === "bn" ? item.ctaLabelBn : item.ctaLabelEn}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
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
