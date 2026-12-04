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
    const userId = String(body.userId || "").trim();
    if (!userId) {
      return NextResponse.json({ error: "userId is required." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const validRoles = new Set(["MEMBER", "MODERATOR", "ADMIN", "SUPER_ADMIN"]);
    const role =
      body.role && validRoles.has(String(body.role))
        ? String(body.role)
        : undefined;

    const nextName =
      body.name !== undefined ? String(body.name).trim() : undefined;
    if (nextName !== undefined && !nextName) {
      return NextResponse.json(
        { error: "Member name cannot be empty." },
        { status: 400 }
      );
    }

    let nextEmail: string | undefined;
    if (body.email !== undefined) {
      const normalizedEmail = String(body.email).trim().toLowerCase();
      if (!normalizedEmail || !normalizedEmail.includes("@")) {
        return NextResponse.json(
          { error: "Please provide a valid email address." },
          { status: 400 }
        );
      }
      if (normalizedEmail !== existing.email) {
        const collision = await prisma.user.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        });
        if (collision && collision.id !== userId) {
          return NextResponse.json(
            { error: "Another member already uses this email." },
            { status: 409 }
          );
        }
      }
      nextEmail = normalizedEmail;
    }

    const validStatuses = new Set(["ACTIVE", "SUSPENDED"]);
    const nextStatus =
      body.status !== undefined && validStatuses.has(String(body.status))
        ? String(body.status)
        : undefined;

    const toNullableString = (val: unknown) => {
      if (val === undefined) return undefined;
      if (val === null) return null;
      const trimmed = String(val).trim();
      return trimmed.length > 0 ? trimmed : null;
    };

    const profileUpdateData = {
      ...(body.memberCode !== undefined && String(body.memberCode).trim()
        ? { memberCode: String(body.memberCode).trim() }
        : {}),
      ...(body.designation !== undefined
        ? { designation: String(body.designation).trim() || "সদস্য" }
        : {}),
      ...(body.designationEn !== undefined
        ? { designationEn: String(body.designationEn).trim() || "Member" }
        : {}),
      ...(body.wing !== undefined
        ? { wing: String(body.wing).trim() || "MAIN" }
        : {}),
      ...(body.bio !== undefined ? { bio: toNullableString(body.bio) } : {}),
      ...(body.bloodGroup !== undefined
        ? { bloodGroup: toNullableString(body.bloodGroup) }
        : {}),
      ...(body.district !== undefined
        ? { district: toNullableString(body.district) }
        : {}),
      ...(body.upazila !== undefined
        ? { upazila: toNullableString(body.upazila) }
        : {}),
      ...(body.phone !== undefined
        ? { phone: toNullableString(body.phone) }
        : {}),
      ...(body.isCommittee !== undefined
        ? { isCommittee: Boolean(body.isCommittee) }
        : {}),
      ...(body.committeeOrder !== undefined
        ? { committeeOrder: Number(body.committeeOrder) || 0 }
        : {}),
      ...(nextStatus !== undefined ? { status: nextStatus } : {}),
    };

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(nextName !== undefined ? { name: nextName } : {}),
        ...(nextEmail !== undefined ? { email: nextEmail } : {}),
        ...(role ? { role } : {}),
        ...(body.avatarUrl !== undefined
          ? { avatarUrl: toNullableString(body.avatarUrl) }
          : {}),
        ...(Object.keys(profileUpdateData).length > 0
          ? {
              profile: {
                upsert: {
                  create: {
                    memberCode:
                      profileUpdateData.memberCode ||
                      `BC-${Date.now().toString(36).toUpperCase().slice(-5)}`,
                    designation: profileUpdateData.designation || "সদস্য",
                    designationEn: profileUpdateData.designationEn || "Member",
                    wing: profileUpdateData.wing || "MAIN",
                    phone: profileUpdateData.phone ?? null,
                    bloodGroup: profileUpdateData.bloodGroup ?? null,
                    district: profileUpdateData.district ?? null,
                    upazila: profileUpdateData.upazila ?? null,
                    bio: profileUpdateData.bio ?? null,
                    isCommittee: profileUpdateData.isCommittee ?? false,
                    committeeOrder: profileUpdateData.committeeOrder ?? 99,
                    status: profileUpdateData.status || "ACTIVE",
                  },
                  update: profileUpdateData,
                },
              },
            }
          : {}),
      },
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
