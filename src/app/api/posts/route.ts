import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";
import { detectEmbedType, slugify } from "@/lib/utils";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const includeDrafts = searchParams.get("drafts") === "true";

  let statusFilter: string | undefined = "PUBLISHED";
  if (includeDrafts) {
    const { user } = await requireModeratorOrAdmin();
    if (user) statusFilter = undefined;
  }

  const posts = await prisma.post.findMany({
    where: {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(type ? { type } : {}),
      ...(category ? { category: { slug: category } } : {}),
      ...(q
        ? {
            OR: [
              { titleBn: { contains: q } },
              { titleEn: { contains: q } },
              { excerptBn: { contains: q } },
              { excerptEn: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      author: { select: { id: true, name: true, avatarUrl: true } },
      _count: { select: { comments: true, reactions: true, bookmarks: true } },
    },
    orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
  });

  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
  });

  return NextResponse.json({ posts, categories });
}

export async function POST(req: Request) {
  const { user, error } = await requireModeratorOrAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const titleBn = String(body.titleBn || "").trim();
    const titleEn = String(body.titleEn || titleBn).trim();
    const contentBn = String(body.contentBn || "").trim();
    const contentEn = String(body.contentEn || contentBn).trim();
    const excerptBn =
      String(body.excerptBn || "").trim() || contentBn.slice(0, 180);
    const excerptEn =
      String(body.excerptEn || "").trim() || contentEn.slice(0, 180);
    const type = String(body.type || "POST");
    const videoUrl = body.videoUrl ? String(body.videoUrl).trim() : null;
    const embedType =
      body.embedType && body.embedType !== "AUTO"
        ? String(body.embedType)
        : detectEmbedType(videoUrl);

    if (!titleBn || !contentBn || !body.categoryId) {
      return NextResponse.json(
        { error: "Title, content, and category are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(titleEn || titleBn);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    const incomingImages = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u || "").trim())
          .filter(Boolean)
      : [];
    const primaryCover =
      incomingImages[0] ||
      (body.coverImage ? String(body.coverImage).trim() : "") ||
      "/images/hero-stupa.jpg";
    const normalizedImages =
      incomingImages.length > 0 ? incomingImages : [primaryCover];

    const post = await prisma.post.create({
      data: {
        slug: uniqueSlug,
        titleBn,
        titleEn,
        excerptBn,
        excerptEn,
        contentBn,
        contentEn,
        type,
        coverImage: primaryCover,
        imagesJson: JSON.stringify(normalizedImages),
        videoUrl,
        embedType,
        seriesName: body.seriesName ? String(body.seriesName).trim() : null,
        duration: body.duration ? String(body.duration).trim() : null,
        authorName: body.authorName ? String(body.authorName).trim() : null,
        fbSourceUrl: body.fbSourceUrl ? String(body.fbSourceUrl).trim() : null,
        isPinned: Boolean(body.isPinned),
        status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
        authorId: user!.id,
        categoryId: String(body.categoryId),
      },
      include: { category: true },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("Create post error:", err);
    return NextResponse.json(
      { error: "Failed to create post." },
      { status: 500 }
    );
  }
}
