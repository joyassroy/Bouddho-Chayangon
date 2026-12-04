import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";

export async function GET() {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  try {
    const body = await req.json();
    const settings = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {
        ...(body.orgNameBn !== undefined ? { orgNameBn: String(body.orgNameBn) } : {}),
        ...(body.orgNameEn !== undefined ? { orgNameEn: String(body.orgNameEn) } : {}),
        ...(body.taglineBn !== undefined ? { taglineBn: String(body.taglineBn) } : {}),
        ...(body.taglineEn !== undefined ? { taglineEn: String(body.taglineEn) } : {}),
        ...(body.heroTitleBn !== undefined ? { heroTitleBn: String(body.heroTitleBn) } : {}),
        ...(body.heroTitleEn !== undefined ? { heroTitleEn: String(body.heroTitleEn) } : {}),
        ...(body.heroSubtitleBn !== undefined ? { heroSubtitleBn: String(body.heroSubtitleBn) } : {}),
        ...(body.heroSubtitleEn !== undefined ? { heroSubtitleEn: String(body.heroSubtitleEn) } : {}),
        ...(body.noticeTickerBn !== undefined ? { noticeTickerBn: String(body.noticeTickerBn) } : {}),
        ...(body.noticeTickerEn !== undefined ? { noticeTickerEn: String(body.noticeTickerEn) } : {}),
        ...(body.aboutBn !== undefined ? { aboutBn: String(body.aboutBn) } : {}),
        ...(body.aboutEn !== undefined ? { aboutEn: String(body.aboutEn) } : {}),
        ...(body.addressBn !== undefined ? { addressBn: String(body.addressBn) } : {}),
        ...(body.addressEn !== undefined ? { addressEn: String(body.addressEn) } : {}),
        ...(body.contactEmail !== undefined ? { contactEmail: String(body.contactEmail) } : {}),
        ...(body.contactPhone !== undefined ? { contactPhone: String(body.contactPhone) } : {}),
        ...(body.facebookUrl !== undefined ? { facebookUrl: String(body.facebookUrl) } : {}),
        ...(body.youtubeUrl !== undefined ? { youtubeUrl: String(body.youtubeUrl) } : {}),
        ...(body.statsMembers !== undefined ? { statsMembers: Number(body.statsMembers) } : {}),
        ...(body.statsEvents !== undefined ? { statsEvents: Number(body.statsEvents) } : {}),
        ...(body.statsScholarships !== undefined ? { statsScholarships: Number(body.statsScholarships) } : {}),
        ...(body.statsWelfare !== undefined ? { statsWelfare: Number(body.statsWelfare) } : {}),
        ...(body.navJson !== undefined
          ? {
              navJson:
                typeof body.navJson === "string"
                  ? body.navJson
                  : JSON.stringify(body.navJson),
            }
          : {}),
        ...(body.heroImagesJson !== undefined
          ? {
              heroImagesJson:
                typeof body.heroImagesJson === "string"
                  ? body.heroImagesJson
                  : JSON.stringify(body.heroImagesJson),
            }
          : {}),
        ...(body.pagesJson !== undefined
          ? {
              pagesJson:
                typeof body.pagesJson === "string"
                  ? body.pagesJson
                  : JSON.stringify(body.pagesJson),
            }
          : {}),
      },
      create: { id: "default" },
    });
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json(
      { error: "Failed to update site settings." },
      { status: 500 }
    );
  }
}
