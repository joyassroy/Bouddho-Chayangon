import { Suspense } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, MessageCircle, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function ContactContent() {
  const [lang, settings] = await Promise.all([
    getServerLang(),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
          {lang === "bn" ? "সরাসরি যোগাযোগ" : "Get in Touch"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          {lang === "bn" ? "যোগাযোগ" : "Contact Bouddho Chayangon"}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {lang === "bn"
            ? "সংগঠনের কার্যক্রম, সদস্যপদ, মেধাবৃত্তি, চিকিৎসা ও শিক্ষা সহায়তা সংক্রান্ত যেকোনো তথ্যের জন্য যোগাযোগ করুন।"
            : "Reach out regarding membership, scholarships, medical/education support, or cultural events."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 space-y-5 shadow-sm">
          <h2 className="font-display text-xl font-bold">
            {lang === "bn" ? "কেন্দ্রীয় কার্যালয় ও হটলাইন" : "Office & Hotline"}
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[var(--saffron)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  {lang === "bn" ? "ঠিকানা" : "Address"}
                </div>
                <div className="text-[var(--text-muted)]">
                  {lang === "bn" ? settings?.addressBn : settings?.addressEn}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-[var(--emerald)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  {lang === "bn"
                    ? "সাধারণ সম্পাদক (হোয়াটসঅ্যাপ ও ফোন)"
                    : "General Secretary (WhatsApp & Phone)"}
                </div>
                <div className="text-[var(--text-muted)]">+880 1834-882610</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[var(--saffron)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  {lang === "bn" ? "অফিস নম্বর" : "Office Phone"}
                </div>
                <div className="text-[var(--text-muted)]">{settings?.contactPhone}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[var(--maroon)] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  {lang === "bn" ? "ইমেইল" : "Email"}
                </div>
                <div className="text-[var(--text-muted)]">{settings?.contactEmail}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)]/70 p-7 space-y-5">
          <h2 className="font-display text-xl font-bold">
            {lang === "bn" ? "সোশ্যাল ও সদস্যপদ লিংক" : "Social & Quick Links"}
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {lang === "bn"
              ? "বৌদ্ধ ছায়াঙ্গনের প্রতিদিনের আপডেট, ভ্লগ ও লাইভ অনুষ্ঠান দেখতে আমাদের অফিশিয়াল ফেসবুক পেজের সাথে যুক্ত থাকুন অথবা নতুন সদস্য হিসেবে আবেদন করুন।"
              : "Follow our official Facebook page for daily updates and vlogs, or apply directly to join as a member."}
          </p>

          <div className="flex flex-wrap gap-3">
            {settings?.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#1877F2] text-white"
              >
                Facebook Page
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <Link
              href="/join"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]"
            >
              {lang === "bn" ? "নতুন সদস্য আবেদন" : "New Member Application"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<SacredLotusLoader />}>
      <ContactContent />
    </Suspense>
  );
}
