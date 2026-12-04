import { Suspense } from "react";
import { Calendar, MapPin, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang, t } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { formatDateBn } from "@/lib/utils";
import { parseImageList } from "@/lib/nav-config";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { EventRegisterModal } from "@/components/EventRegisterModal";

async function EventsContent() {
  const [lang, user, events] = await Promise.all([
    getServerLang(),
    getSessionUser(),
    prisma.event.findMany({
      include: { _count: { select: { registrations: true } } },
      orderBy: { eventDate: "asc" },
    }),
  ]);

  const labels = t(lang);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
          {lang === "bn" ? "উৎসব, প্রতিযোগিতা ও সংঘদান" : "Festivals & Contests"}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          {labels.navEvents}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {lang === "bn"
            ? "বৌদ্ধ ছায়াঙ্গনের আসন্ন ধর্মীয় অনুষ্ঠান, বন্দনা-গাথা-সূত্রপাঠ প্রতিযোগিতা এবং কর্মশালার সময়সূচি ও নিবন্ধন।"
            : "Schedule and online registration for Dhamma assemblies, recitation contests, and youth workshops."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {events.map((ev) => {
          const evImages = parseImageList(
            ev.bannerImage,
            ev.imagesJson,
            "/images/hero-stupa.jpg"
          );
          return (
            <article
              key={ev.id}
              className="bc-card group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col shadow-sm"
            >
              <AutoImageSlider
                images={evImages}
                alt={lang === "bn" ? ev.titleBn : ev.titleEn}
                aspectClass="aspect-[16/10]"
                lang={lang}
                intervalMs={4000}
              >
                <span className="pointer-events-none absolute top-3 left-3 z-20 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white shadow-sm">
                  {ev.categoryLabel}
                </span>
              </AutoImageSlider>

            <div className="p-6 flex-1 flex flex-col space-y-4">
              <div className="space-y-1.5 text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[var(--saffron)]" />
                  <span>{formatDateBn(ev.eventDate, lang)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[var(--saffron)]" />
                  <span>{lang === "bn" ? ev.locationBn : ev.locationEn}</span>
                </div>
              </div>

              <h2 className="font-display text-xl font-bold leading-snug">
                {lang === "bn" ? ev.titleBn : ev.titleEn}
              </h2>

              <p className="text-sm text-[var(--text-muted)] flex-1">
                {lang === "bn" ? ev.descriptionBn : ev.descriptionEn}
              </p>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <Users className="w-3.5 h-3.5 text-[var(--emerald)]" />
                  {ev._count.registrations}{" "}
                  {lang === "bn" ? "জন নিবন্ধিত" : "registered"}
                </span>

                {ev.registrationOpen ? (
                  <EventRegisterModal
                    eventId={ev.id}
                    eventTitle={lang === "bn" ? ev.titleBn : ev.titleEn}
                    lang={lang}
                    defaultName={user?.name || ""}
                    defaultEmail={user?.email || ""}
                    defaultPhone={user?.profile?.phone || ""}
                  />
                ) : (
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    {lang === "bn" ? "নিবন্ধন বন্ধ" : "Closed"}
                  </span>
                )}
              </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          অনুষ্ঠানের তালিকা লোড হচ্ছে...
        </div>
      }
    >
      <EventsContent />
    </Suspense>
  );
}
