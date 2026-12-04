import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerLang } from "@/lib/i18n";
import { getSessionUser } from "@/lib/auth";
import { MemberDashboardClient } from "@/components/MemberDashboardClient";

async function DashboardContent() {
  const [lang, user] = await Promise.all([getServerLang(), getSessionUser()]);
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [bookmarks, eventRegs, applications] = await Promise.all([
    prisma.bookmark.findMany({
      where: { userId: user.id },
      include: {
        post: {
          select: { slug: true, titleBn: true, titleEn: true, type: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.eventRegistration.findMany({
      where: { userId: user.id },
      include: {
        event: { select: { titleBn: true, titleEn: true, eventDate: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.recruitmentApplication.findMany({
      where: {
        OR: [{ userId: user.id }, { applicantEmail: user.email }],
      },
      include: {
        campaign: { select: { titleBn: true, titleEn: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <MemberDashboardClient
      lang={lang}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile
          ? {
              ...user.profile,
              joinedAt: user.profile.joinedAt.toISOString(),
            }
          : null,
      }}
      bookmarks={bookmarks}
      eventRegs={eventRegs.map((r) => ({
        id: r.id,
        ticketCode: r.ticketCode,
        event: {
          titleBn: r.event.titleBn,
          titleEn: r.event.titleEn,
          eventDate: r.event.eventDate.toISOString(),
        },
      }))}
      applications={applications.map((a) => ({
        id: a.id,
        status: a.status,
        reviewerNotes: a.reviewerNotes,
        createdAt: a.createdAt.toISOString(),
        campaign: a.campaign,
      }))}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[var(--text-muted)]">
          সদস্য পোর্টাল লোড হচ্ছে...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
