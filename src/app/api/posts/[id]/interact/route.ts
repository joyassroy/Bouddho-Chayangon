import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/api-helpers";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const { id: postId } = await context.params;
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "react") {
      const type = ["SADHU", "LOVE", "INSPIRE"].includes(body.type)
        ? body.type
        : "SADHU";
      const existing = await prisma.reaction.findUnique({
        where: { postId_userId: { postId, userId: user!.id } },
      });

      if (existing && existing.type === type) {
        await prisma.reaction.delete({ where: { id: existing.id } });
        return NextResponse.json({ reacted: false, type: null });
      }
      await prisma.reaction.upsert({
        where: { postId_userId: { postId, userId: user!.id } },
        update: { type },
        create: { postId, userId: user!.id, type },
      });
      return NextResponse.json({ reacted: true, type });
    }

    if (action === "bookmark") {
      const existing = await prisma.bookmark.findUnique({
        where: { postId_userId: { postId, userId: user!.id } },
      });
      if (existing) {
        await prisma.bookmark.delete({ where: { id: existing.id } });
        return NextResponse.json({ bookmarked: false });
      }
      await prisma.bookmark.create({
        data: { postId, userId: user!.id },
      });
      return NextResponse.json({ bookmarked: true });
    }

    if (action === "comment") {
      const text = String(body.body || "").trim();
      if (!text || text.length > 1000) {
        return NextResponse.json(
          { error: "Comment must be 1–1000 characters." },
          { status: 400 }
        );
      }
      const comment = await prisma.comment.create({
        data: { postId, userId: user!.id, body: text, isApproved: true },
        include: {
          user: { select: { id: true, name: true, avatarUrl: true } },
        },
      });
      return NextResponse.json({ comment }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("Post interact error:", err);
    return NextResponse.json({ error: "Action failed." }, { status: 500 });
  }
}
