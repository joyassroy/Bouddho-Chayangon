import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateMemberCode, requireModeratorOrAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      profile: true,
    },
    orderBy: [{ createdAt: "desc" }],
  });

  return NextResponse.json({ members: users });
}

export async function POST(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const designation = String(body.designation || "কার্যনির্বাহী সদস্য").trim();
    const designationEn = String(body.designationEn || designation).trim();
    const wing = String(body.wing || "কেন্দ্রীয় নির্বাহী পর্ষদ").trim();
    const phone = body.phone ? String(body.phone).trim() : null;
    const upazila = body.upazila ? String(body.upazila).trim() : null;
    const bloodGroup = body.bloodGroup ? String(body.bloodGroup).trim() : null;
    const bio = body.bio ? String(body.bio).trim() : null;
    const avatarUrl = body.avatarUrl ? String(body.avatarUrl).trim() : null;
    const committeeOrder = Number(body.committeeOrder || 10);
    const isCommittee = body.isCommittee !== false;
    const role = ["MEMBER", "MODERATOR", "ADMIN", "SUPER_ADMIN"].includes(
      String(body.role)
    )
      ? String(body.role)
      : "MEMBER";

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const count = await prisma.memberProfile.count();
    const passwordHash = await bcrypt.hash("Member@2026", 10);

    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        avatarUrl,
        profile: {
          create: {
            memberCode: generateMemberCode(count + 150),
            designation,
            designationEn,
            wing,
            phone,
            upazila,
            bloodGroup,
            bio,
            isCommittee,
            committeeOrder,
            status: "ACTIVE",
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        profile: true,
      },
    });

    return NextResponse.json({ member: created }, { status: 201 });
  } catch (err) {
    console.error("Create committee member error:", err);
    return NextResponse.json(
      { error: "Failed to add member." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  try {
    const body = await req.json();
    const userId = String(body.userId || "");
    if (!userId) {
      return NextResponse.json({ error: "userId is required." }, { status: 400 });
    }

    const validRoles = new Set(["MEMBER", "MODERATOR", "ADMIN", "SUPER_ADMIN"]);
    const role =
      body.role && validRoles.has(String(body.role))
        ? String(body.role)
        : undefined;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(role ? { role } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
        profile: {
          update: {
            ...(body.designation !== undefined
              ? { designation: String(body.designation) }
              : {}),
            ...(body.designationEn !== undefined
              ? { designationEn: String(body.designationEn) }
              : {}),
            ...(body.wing !== undefined ? { wing: String(body.wing) } : {}),
            ...(body.bio !== undefined ? { bio: String(body.bio) } : {}),
            ...(body.upazila !== undefined
              ? { upazila: String(body.upazila) }
              : {}),
            ...(body.phone !== undefined ? { phone: String(body.phone) } : {}),
            ...(body.isCommittee !== undefined
              ? { isCommittee: Boolean(body.isCommittee) }
              : {}),
            ...(body.committeeOrder !== undefined
              ? { committeeOrder: Number(body.committeeOrder) }
              : {}),
            ...(body.status !== undefined
              ? { status: String(body.status) }
              : {}),
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        profile: true,
      },
    });

    return NextResponse.json({ member: updated });
  } catch (err) {
    console.error("Member update error:", err);
    return NextResponse.json(
      { error: "Failed to update member." },
      { status: 500 }
    );
  }
}
