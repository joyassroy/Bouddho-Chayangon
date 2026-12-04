import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";

export async function GET(req: Request) {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const applications = await prisma.recruitmentApplication.findMany({
    where: status ? { status } : undefined,
    include: {
      campaign: { select: { titleBn: true, titleEn: true } },
      reviewedBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ applications });
}
