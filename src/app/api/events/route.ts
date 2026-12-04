import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";
import { slugify } from "@/lib/utils";

export async function GET() {
  const events = await prisma.event.findMany({
    include: { _count: { select: { registrations: true } } },
    orderBy: { eventDate: "asc" },
  });
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const titleBn = String(body.titleBn || "").trim();
    const titleEn = String(body.titleEn || titleBn).trim();
    const descriptionBn = String(body.descriptionBn || "").trim();
    const descriptionEn = String(body.descriptionEn || descriptionBn).trim();
    const locationBn = String(body.locationBn || "চট্টগ্রাম").trim();
    const locationEn = String(body.locationEn || locationBn).trim();
    const eventDate = new Date(body.eventDate);

    if (!titleBn || Number.isNaN(eventDate.getTime())) {
      return NextResponse.json(
        { error: "Valid title and event date are required." },
        { status: 400 }
      );
    }

    const incomingImages = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u || "").trim())
          .filter(Boolean)
      : [];
    const primaryBanner =
      incomingImages[0] ||
      (body.bannerImage ? String(body.bannerImage).trim() : "") ||
      "/images/hero-stupa.jpg";
    const normalizedImages =
      incomingImages.length > 0 ? incomingImages : [primaryBanner];

    const event = await prisma.event.create({
      data: {
        slug: `${slugify(titleEn)}-${Date.now().toString(36)}`,
        titleBn,
        titleEn,
        descriptionBn,
        descriptionEn,
        locationBn,
        locationEn,
        eventDate,
        bannerImage: primaryBanner,
        imagesJson: JSON.stringify(normalizedImages),
        categoryLabel: body.categoryLabel ? String(body.categoryLabel) : "ধর্মীয় ও সাংস্কৃতিক",
        registrationOpen: body.registrationOpen !== false,
      },
    });
    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "Missing event id." }, { status: 400 });
    }

    const incomingImages = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u || "").trim())
          .filter(Boolean)
      : undefined;

    const nextBanner =
      incomingImages !== undefined
        ? incomingImages[0] ||
          (body.bannerImage ? String(body.bannerImage).trim() : "/images/hero-stupa.jpg")
        : body.bannerImage !== undefined
          ? String(body.bannerImage)
          : undefined;

    let parsedDate: Date | undefined;
    if (body.eventDate !== undefined) {
      const d = new Date(body.eventDate);
      if (!Number.isNaN(d.getTime())) parsedDate = d;
    }

    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(body.titleBn !== undefined ? { titleBn: String(body.titleBn) } : {}),
        ...(body.titleEn !== undefined ? { titleEn: String(body.titleEn) } : {}),
        ...(body.descriptionBn !== undefined
          ? { descriptionBn: String(body.descriptionBn) }
          : {}),
        ...(body.descriptionEn !== undefined
          ? { descriptionEn: String(body.descriptionEn) }
          : {}),
        ...(body.locationBn !== undefined
          ? { locationBn: String(body.locationBn) }
          : {}),
        ...(body.locationEn !== undefined
          ? { locationEn: String(body.locationEn) }
          : {}),
        ...(parsedDate ? { eventDate: parsedDate } : {}),
        ...(nextBanner !== undefined ? { bannerImage: nextBanner } : {}),
        ...(incomingImages !== undefined
          ? { imagesJson: JSON.stringify(incomingImages) }
          : {}),
        ...(body.categoryLabel !== undefined
          ? { categoryLabel: String(body.categoryLabel) }
          : {}),
        ...(body.registrationOpen !== undefined
          ? { registrationOpen: Boolean(body.registrationOpen) }
          : {}),
      },
      include: { _count: { select: { registrations: true } } },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Update event error:", err);
    return NextResponse.json({ error: "Failed to update event." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing event id." }, { status: 400 });
  }
  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
