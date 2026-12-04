import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";
import { detectEmbedType } from "@/lib/utils";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const videoUrl =
      body.videoUrl !== undefined
        ? body.videoUrl
          ? String(body.videoUrl).trim()
          : null
        : undefined;

    const incomingImages = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u || "").trim())
          .filter(Boolean)
      : undefined;

    const nextCover =
      incomingImages !== undefined
        ? incomingImages[0] ||
          (body.coverImage ? String(body.coverImage).trim() : "/images/hero-stupa.jpg")
        : body.coverImage !== undefined
          ? String(body.coverImage)
          : undefined;

    const updated = await prisma.post.update({
      where: { id },
      data: {
        ...(body.titleBn !== undefined ? { titleBn: String(body.titleBn) } : {}),
        ...(body.titleEn !== undefined ? { titleEn: String(body.titleEn) } : {}),
        ...(body.excerptBn !== undefined ? { excerptBn: String(body.excerptBn) } : {}),
        ...(body.excerptEn !== undefined ? { excerptEn: String(body.excerptEn) } : {}),
        ...(body.contentBn !== undefined ? { contentBn: String(body.contentBn) } : {}),
        ...(body.contentEn !== undefined ? { contentEn: String(body.contentEn) } : {}),
        ...(body.type !== undefined ? { type: String(body.type) } : {}),
        ...(nextCover !== undefined ? { coverImage: nextCover } : {}),
        ...(incomingImages !== undefined
          ? { imagesJson: JSON.stringify(incomingImages) }
          : body.imagesJson !== undefined
            ? { imagesJson: String(body.imagesJson) }
            : {}),
        ...(body.fbSourceUrl !== undefined
          ? { fbSourceUrl: body.fbSourceUrl ? String(body.fbSourceUrl).trim() : null }
          : {}),
        ...(videoUrl !== undefined
          ? { videoUrl, embedType: detectEmbedType(videoUrl) }
          : {}),
        ...(body.seriesName !== undefined
          ? { seriesName: body.seriesName ? String(body.seriesName) : null }
          : {}),
        ...(body.duration !== undefined
          ? { duration: body.duration ? String(body.duration) : null }
          : {}),
        ...(body.authorName !== undefined
          ? { authorName: body.authorName ? String(body.authorName).trim() : null }
          : {}),
        ...(body.isPinned !== undefined ? { isPinned: Boolean(body.isPinned) } : {}),
        ...(body.status !== undefined ? { status: String(body.status) } : {}),
        ...(body.categoryId !== undefined ? { categoryId: String(body.categoryId) } : {}),
      },
      include: { category: true },
    });

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error("Update post error:", err);
    return NextResponse.json({ error: "Failed to update post." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete post error:", err);
    return NextResponse.json({ error: "Failed to delete post." }, { status: 500 });
  }
}
