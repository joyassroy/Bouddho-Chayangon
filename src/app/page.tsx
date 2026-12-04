import { Suspense } from "react";
import Link from "next/link";
import {
  Sparkles,
  PlayCircle,
  BookOpen,
  Calendar,
  MapPin,
  Users,
  Award,
  HeartHandshake,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getServerLang, t } from "@/lib/i18n";
import { formatDateBn } from "@/lib/utils";
import { DEFAULT_HERO_IMAGES, parseImageList } from "@/lib/nav-config";
import { AutoImageSlider } from "@/components/AutoImageSlider";
import { PostCard } from "@/components/PostCard";
import { SacredDivider } from "@/components/BrandMark";

async function HomeContent() {
  const lang = await getServerLang();
  const labels = t(lang);

  const [settings, posts, events, committee, campaign] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      include: {
        category: true,
        author: { select: { name: true } },
        _count: { select: { comments: true, reactions: true } },
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      take: 6,
    }),
    prisma.event.findMany({
      orderBy: { eventDate: "asc" },
      take: 3,
    }),
    prisma.memberProfile.findMany({
      where: { isCommittee: true, status: "ACTIVE" },
      include: { user: { select: { name: true, avatarUrl: true } } },
      orderBy: { committeeOrder: "asc" },
      take: 4,
    }),
    prisma.recruitmentCampaign.findFirst({
      select: { isOpen: true, titleBn: true, titleEn: true, endsAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const featuredVlog = posts.find((p) => p.type === "VLOG");
  const nextEvent = events[0];
  const parsedHero = parseImageList(null, settings?.heroImagesJson);
  const heroSlides = parsedHero.length > 0 ? parsedHero : DEFAULT_HERO_IMAGES;
  const featuredVlogImages = featuredVlog
    ? parseImageList(
        featuredVlog.coverImage,
        featuredVlog.imagesJson,
        "/images/cultural-lanterns.jpg"
      )
    : [];

  return (
    <div className="space-y-16 pb-12">
      {/* 1. Sacred Heritage Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] sacred-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
                  {lang === "bn"
                    ? settings?.taglineBn
                    : settings?.taglineEn}
                </span>
                {campaign?.isOpen && (
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--emerald)] text-white hover:opacity-95 transition-opacity"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {labels.recruitmentOpenBadge}
                  </Link>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.2] text-[var(--text)]">
                {lang === "bn" ? settings?.heroTitleBn : settings?.heroTitleEn}
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-muted)] max-w-2xl leading-relaxed">
                {lang === "bn"
                  ? settings?.heroSubtitleBn
                  : settings?.heroSubtitleEn}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/join"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] shadow-md hover:opacity-95 transition-opacity"
                >
                  <Sparkles className="w-4 h-4" />
                  {labels.joinNow}
                </Link>
                <Link
                  href="/vlogs"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors"
                >
                  <PlayCircle className="w-4 h-4 text-[var(--maroon)]" />
                  {labels.exploreVlogs}
                </Link>
                <Link
                  href="/posts"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--saffron)] transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  {labels.explorePosts}
                </Link>
              </div>
            </div>

            {/* Hero Auto-Sliding Showcase + Next Event Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-xl group">
                <AutoImageSlider
                  images={heroSlides}
                  alt="Bouddho Chayangon Showcase Gallery"
                  aspectClass="aspect-[4/3]"
                  intervalMs={4200}
                  lang={lang}
                  showCounterBadge={false}
                >
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent z-10" />
                  {nextEvent && (
                    <div
                      className={`absolute left-4 right-4 z-20 text-white space-y-1.5 ${
                        heroSlides.length > 1 ? "bottom-10" : "bottom-4"
                      }`}
                    >
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]">
                        {lang === "bn" ? "আসন্ন কর্মসূচি" : "Next Event"} •{" "}
                        {formatDateBn(nextEvent.eventDate, lang)}
                      </span>
                      <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                        {lang === "bn" ? nextEvent.titleBn : nextEvent.titleEn}
                      </h2>
                      <div className="flex items-center justify-between text-xs text-white/85 pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-amber-300" />
                          {lang === "bn"
                            ? nextEvent.locationBn
                            : nextEvent.locationEn}
                        </span>
                        <Link
                          href="/events"
                          className="font-semibold text-amber-300 hover:underline"
                        >
                          {labels.registerEvent} →
                        </Link>
                      </div>
                    </div>
                  )}
                </AutoImageSlider>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Posts & Vlogs Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
              {lang === "bn" ? "ফেসবুক ও কমিউনিটি ফিড" : "Posts & Vlog Hub"}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {labels.latestUpdates}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {settings?.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--saffron)] transition-colors"
              >
                {lang === "bn" ? "ফেসবুক পেজ" : "Facebook Page"}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <Link
              href="/posts"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--saffron)] hover:underline"
            >
              {labels.explorePosts}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Highlighted Featured Vlog Strip */}
        {featuredVlog && (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative bg-black group">
              <AutoImageSlider
                images={featuredVlogImages}
                alt={lang === "bn" ? featuredVlog.titleBn : featuredVlog.titleEn}
                aspectClass="aspect-video lg:h-full lg:min-h-64"
                href={`/posts/${featuredVlog.slug}`}
                lang={lang}
                intervalMs={4000}
              >
                <Link
                  href={`/posts/${featuredVlog.slug}`}
                  className="pointer-events-auto absolute inset-0 z-10 flex items-center justify-center group"
                  aria-label="Play featured vlog"
                >
                  <span className="w-16 h-16 rounded-full bg-[var(--saffron)] text-[var(--saffron-text)] flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                    <PlayCircle className="w-8 h-8" />
                  </span>
                </Link>
              </AutoImageSlider>
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--maroon)] text-white">
                  {lang === "bn" ? "ফিচার্ড ভ্লগ" : "Featured Vlog"}
                </span>
                {featuredVlog.seriesName && (
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    • {featuredVlog.seriesName}
                  </span>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold leading-snug">
                {lang === "bn" ? featuredVlog.titleBn : featuredVlog.titleEn}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {lang === "bn" ? featuredVlog.excerptBn : featuredVlog.excerptEn}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/posts/${featuredVlog.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)]"
                >
                  <PlayCircle className="w-4 h-4" />
                  {labels.watchVlog}
                </Link>
                <Link
                  href="/vlogs"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border border-[var(--border)] hover:border-[var(--saffron)]"
                >
                  {lang === "bn" ? "সব ভ্লগ সিরিজ" : "All Vlog Series"}
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} lang={lang} />
          ))}
        </div>
      </section>

      <SacredDivider />

      {/* 3. Live Impact Metrics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[var(--maroon)] text-white p-8 sm:p-12 shadow-lg">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {labels.impactTitle}
            </h2>
            <p className="text-sm text-white/80 mt-2">
              {lang === "bn" ? settings?.aboutBn : settings?.aboutEn}
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              {
                icon: <Users className="w-6 h-6 text-amber-300 mx-auto" />,
                val: `${settings?.statsMembers ?? 350}+`,
                label: labels.membersCount,
              },
              {
                icon: <Calendar className="w-6 h-6 text-amber-300 mx-auto" />,
                val: `${settings?.statsEvents ?? 85}+`,
                label: labels.eventsCount,
              },
              {
                icon: <Award className="w-6 h-6 text-amber-300 mx-auto" />,
                val: `${settings?.statsScholarships ?? 140}+`,
                label: labels.scholarshipsCount,
              },
              {
                icon: <HeartHandshake className="w-6 h-6 text-amber-300 mx-auto" />,
                val: `${settings?.statsWelfare ?? 60}+`,
                label: labels.welfareCount,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 space-y-2"
              >
                {stat.icon}
                <div className="font-display text-3xl sm:text-4xl font-bold text-amber-200">
                  {stat.val}
                </div>
                <div className="text-xs sm:text-sm text-white/90 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Committee & Leadership */}
      {committee.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--saffron)]">
                {lang === "bn" ? "কেন্দ্রীয় পর্ষদ" : "Executive Committee"}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                {labels.committeeTitle}
              </h2>
            </div>
            <Link
              href="/committee"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--saffron)] hover:underline"
            >
              {lang === "bn" ? "সম্পূর্ণ কার্যনির্বাহী পর্ষদ দেখুন" : "View Full Committee"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {committee.map((m) => (
              <div
                key={m.id}
                className="bc-card rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3 text-center"
              >
                <div className="w-16 h-16 rounded-full mx-auto bg-gradient-to-br from-[var(--saffron)] to-[var(--maroon)] text-white flex items-center justify-center font-display text-2xl font-bold shadow">
                  {m.user.name.slice(0, 1)}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{m.user.name}</h3>
                  <div className="text-xs font-semibold text-[var(--saffron)] mt-0.5">
                    {lang === "bn" ? m.designation : m.designationEn}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-1">
                    {m.wing}
                  </div>
                </div>
                {m.bio && (
                  <p className="text-xs text-[var(--text-muted)] line-clamp-3">
                    {m.bio}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Dynamic Club Member Recruitment Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[var(--border)] bg-gradient-to-r from-[var(--surface-muted)] via-[var(--surface)] to-[var(--surface-muted)] p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-white ${
                campaign?.isOpen ? "bg-[var(--emerald)]" : "bg-[var(--text-muted)]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {campaign?.isOpen
                ? labels.recruitmentOpenBadge
                : labels.recruitmentClosedBadge}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {campaign
                ? lang === "bn"
                  ? campaign.titleBn
                  : campaign.titleEn
                : labels.joinNow}
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              {lang === "bn"
                ? "বৌদ্ধ সংস্কৃতি, ধর্মীয় শিক্ষা, ভ্লগিং ও মানবিক সেবায় কাজ করতে আগ্রহী তরুণ-তরুণীরা আমাদের ডাইনামিক অনলাইন ফরমের মাধ্যমে সরাসরি আবেদন করতে পারেন।"
                : "Passionate youth interested in Buddhist culture, Dhamma education, media vlogging, and community welfare can apply directly through our dynamic portal."}
            </p>
          </div>
          <Link
            href="/join"
            className="shrink-0 inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold bg-[var(--saffron)] text-[var(--saffron-text)] shadow-md hover:opacity-95 transition-opacity"
          >
            {labels.joinNow}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[var(--text-muted)]">
          লোড হচ্ছে...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
