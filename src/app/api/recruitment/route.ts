import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";

export async function GET() {
  const campaign = await prisma.recruitmentCampaign.findFirst({
    include: {
      fields: {
        orderBy: { order: "asc" },
      },
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ campaign });
}

export async function PATCH(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  try {
    const body = await req.json();
    const existing = await prisma.recruitmentCampaign.findFirst({
      orderBy: { createdAt: "desc" },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "No recruitment campaign found." },
        { status: 404 }
      );
    }

    const updated = await prisma.recruitmentCampaign.update({
      where: { id: existing.id },
      data: {
        ...(body.titleBn !== undefined ? { titleBn: String(body.titleBn) } : {}),
        ...(body.titleEn !== undefined ? { titleEn: String(body.titleEn) } : {}),
        ...(body.descriptionBn !== undefined
          ? { descriptionBn: String(body.descriptionBn) }
          : {}),
        ...(body.descriptionEn !== undefined
          ? { descriptionEn: String(body.descriptionEn) }
          : {}),
        ...(body.guidelinesBn !== undefined
          ? { guidelinesBn: String(body.guidelinesBn) }
          : {}),
        ...(body.guidelinesEn !== undefined
          ? { guidelinesEn: String(body.guidelinesEn) }
          : {}),
        ...(body.closedNoticeBn !== undefined
          ? { closedNoticeBn: String(body.closedNoticeBn) }
          : {}),
        ...(body.closedNoticeEn !== undefined
          ? { closedNoticeEn: String(body.closedNoticeEn) }
          : {}),
        ...(body.isOpen !== undefined ? { isOpen: Boolean(body.isOpen) } : {}),
        ...(body.endsAt !== undefined
          ? { endsAt: body.endsAt ? new Date(body.endsAt) : null }
          : {}),
      },
      include: {
        fields: { orderBy: { order: "asc" } },
      },
    });

    return NextResponse.json({ campaign: updated });
  } catch (err) {
    console.error("Update campaign error:", err);
    return NextResponse.json(
      { error: "Failed to update recruitment campaign." },
      { status: 500 }
    );
  }
}
