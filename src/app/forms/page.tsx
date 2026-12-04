import { Suspense } from "react";
import Link from "next/link";
import { FileText, UserPlus, Ticket, HeartHandshake, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { parsePagesConfig } from "@/lib/pages-config";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function FormsContent() {
  const [lang, campaign, settings] = await Promise.all([
    getServerLang(),
    prisma.recruitmentCampaign.findFirst({
      select: { isOpen: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const formsConfig = parsePagesConfig(settings?.pagesJson).forms;
  const visibleForms = formsConfig.items.filter((f) => f.isVisible);

  const pickIcon = (href: string) => {
    if (href === "/join") return <UserPlus className="w-6 h-6 text-[var(--saffron)]" />;
    if (href === "/events") return <Ticket className="w-6 h-6 text-[var(--maroon)]" />;
    if (href === "/contact") return <HeartHandshake className="w-6 h-6 text-[var(--emerald)]" />;
    return <FileText className="w-6 h-6 text-[var(--saffron)]" />;
  };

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
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {lang === "bn" ? formsConfig.subtitleBn : formsConfig.subtitleEn}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visibleForms.map((f) => {
          const isExternal = f.href.startsWith("http");
          const effectiveBadge =
            f.href === "/join" ? (campaign?.isOpen ? "OPEN" : "CLOSED") : f.badge;

          return (
            <div
              key={f.id}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--surface-muted)] flex items-center justify-center">
                    {pickIcon(f.href)}
                  </div>
                  {effectiveBadge && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-muted)] border border-[var(--border)]">
                      {effectiveBadge}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-bold">
                  {lang === "bn" ? f.titleBn : f.titleEn}
                </h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {lang === "bn" ? f.descBn : f.descEn}
                </p>
              </div>
              {isExternal ? (
                <a
                  href={f.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--saffron)] hover:underline"
                >
                  {lang === "bn" ? "ফরম খুলুন" : "Open Form"}
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <Link
                  href={f.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--saffron)] hover:underline"
                >
                  {lang === "bn" ? "ফরম খুলুন" : "Open Form"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          );
        })}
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
