import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getServerLang, t } from "@/lib/i18n";
import { BrandMark } from "./BrandMark";
import { Mail, MapPin, Phone, ExternalLink } from "lucide-react";

export async function Footer() {
  const [lang, settings] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);
  const labels = t(lang);

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-muted)] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Org Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-8 h-8 text-[var(--saffron)]" />
              <span className="font-display text-xl font-bold">
                {lang === "bn"
                  ? settings?.orgNameBn || labels.brand
                  : settings?.orgNameEn || labels.brand}
              </span>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {lang === "bn" ? settings?.aboutBn : settings?.aboutEn}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[var(--text)]">
              {lang === "bn" ? "গুরুত্বপূর্ণ পাতা" : "Quick Links"}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[var(--text-muted)]">
              <li>
                <Link href="/about" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navAbout}
                </Link>
              </li>
              <li>
                <Link href="/branches" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navBranches}
                </Link>
              </li>
              <li>
                <Link href="/committee" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navCommittee}
                </Link>
              </li>
              <li>
                <Link href="/activities" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navActivities}
                </Link>
              </li>
              <li>
                <Link href="/honors" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navHonors}
                </Link>
              </li>
              <li>
                <Link href="/press" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navPress}
                </Link>
              </li>
              <li>
                <Link href="/notices" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navNotices}
                </Link>
              </li>
              <li>
                <Link href="/forms" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navForms}
                </Link>
              </li>
              <li>
                <Link href="/join" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navJoin}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--saffron)] transition-colors">
                  {labels.navContact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[var(--text)]">
              {lang === "bn" ? "যোগাযোগ ও সোশ্যাল" : "Contact & Social"}
            </h3>
            <div className="space-y-2 text-sm text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[var(--saffron)] shrink-0" />
                <span>{lang === "bn" ? settings?.addressBn : settings?.addressEn}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[var(--saffron)] shrink-0" />
                <span>{settings?.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[var(--saffron)] shrink-0" />
                <span>{settings?.contactPhone}</span>
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                {settings?.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--saffron)] transition-colors"
                  >
                    Facebook
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {settings?.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--saffron)] transition-colors"
                  >
                    YouTube
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>
            © {new Date().getFullYear()} {labels.footerRights}
          </span>
          <span>সর্বজীব সুখী হোক • May All Beings Be Happy</span>
        </div>
      </div>
    </footer>
  );
}
