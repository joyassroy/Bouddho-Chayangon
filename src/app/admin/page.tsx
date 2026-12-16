import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { parseNavConfig } from "@/lib/nav-config";
import { parsePagesConfig } from "@/lib/pages-config";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { SacredLotusLoader } from "@/components/SacredLotusLoader";

async function AdminContent() {
  const [lang, user] = await Promise.all([getServerLang(), getSessionUser()]);
  if (!user) {
    redirect("/admin-login?next=/admin");
  }
  if (!isAdminRole(user.role)) {
    redirect("/admin-login");
  }

  const [posts, categories, campaign, applications, members, events, settings] =
    await Promise.all([
      prisma.post.findMany({
        include: { category: { select: { id: true, nameBn: true, nameEn: true } } },
        orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      }),
      prisma.category.findMany({ orderBy: { order: "asc" } }),
      prisma.recruitmentCampaign.findFirst({
        include: { fields: { orderBy: { order: "asc" } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.recruitmentApplication.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatarUrl: true,
          profile: {
            select: {
              memberCode: true,
              designation: true,
              designationEn: true,
              wing: true,
              phone: true,
              bloodGroup: true,
              district: true,
              upazila: true,
              bio: true,
              isCommittee: true,
              committeeOrder: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.event.findMany({
        include: { _count: { select: { registrations: true } } },
        orderBy: { eventDate: "asc" },
      }),
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
    ]);

  return (
    <AdminDashboardClient
      lang={lang}
      adminName={user.name}
      posts={posts.map((p) => ({
        id: p.id,
        slug: p.slug,
        titleBn: p.titleBn,
        titleEn: p.titleEn,
        excerptBn: p.excerptBn,
        excerptEn: p.excerptEn,
        contentBn: p.contentBn,
        contentEn: p.contentEn,
        type: p.type,
        status: p.status,
        isPinned: p.isPinned,
        coverImage: p.coverImage,
        imagesJson: p.imagesJson,
        videoUrl: p.videoUrl,
        fbSourceUrl: p.fbSourceUrl,
        seriesName: p.seriesName,
        duration: p.duration,
        authorName: p.authorName,
        viewCount: p.viewCount,
        publishedAt: p.publishedAt.toISOString(),
        category: p.category,
      }))}
      categories={categories}
      campaign={
        campaign
          ? {
              ...campaign,
              endsAt: campaign.endsAt ? campaign.endsAt.toISOString() : null,
            }
          : null
      }
      applications={applications.map((a) => ({
        id: a.id,
        applicantName: a.applicantName,
        applicantEmail: a.applicantEmail,
        applicantPhone: a.applicantPhone,
        answersJson: a.answersJson,
        status: a.status,
        reviewerNotes: a.reviewerNotes,
        createdAt: a.createdAt.toISOString(),
      }))}
      members={members}
      events={events.map((e) => ({
        id: e.id,
        titleBn: e.titleBn,
        titleEn: e.titleEn,
        descriptionBn: e.descriptionBn,
        descriptionEn: e.descriptionEn,
        locationBn: e.locationBn,
        locationEn: e.locationEn,
        eventDate: e.eventDate.toISOString(),
        bannerImage: e.bannerImage,
        imagesJson: e.imagesJson,
        categoryLabel: e.categoryLabel,
        registrationOpen: e.registrationOpen,
        _count: e._count,
      }))}
      navItems={parseNavConfig(settings?.navJson)}
      pagesContent={parsePagesConfig(settings?.pagesJson)}
      settings={
        settings || {
          orgNameBn: "বৌদ্ধ ছায়াঙ্গন",
          orgNameEn: "Bouddha Chayangon",
          taglineBn: "",
          taglineEn: "",
          heroTitleBn: "",
          heroTitleEn: "",
          heroSubtitleBn: "",
          heroSubtitleEn: "",
          noticeTickerBn: "",
          noticeTickerEn: "",
          aboutBn: "",
          aboutEn: "",
          addressBn: "চট্টগ্রাম মহানগর ও জেলা, বাংলাদেশ",
          addressEn: "Chattogram, Bangladesh",
          contactEmail: "",
          contactPhone: "",
          facebookUrl: "",
          youtubeUrl: "",
          statsMembers: 0,
          statsEvents: 0,
          statsScholarships: 0,
          statsWelfare: 0,
        }
      }
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={<SacredLotusLoader label="অ্যাডমিন প্যানেল লোড হচ্ছে..." />}
    >
      <AdminContent />
    </Suspense>
  );
}
