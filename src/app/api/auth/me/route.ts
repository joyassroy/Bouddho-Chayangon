import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/api-helpers";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const body = await req.json();
    const name = body.name ? String(body.name).trim() : user.name;
    const phone = body.phone !== undefined ? String(body.phone).trim() : undefined;
    const bloodGroup =
      body.bloodGroup !== undefined ? String(body.bloodGroup).trim() : undefined;
    const district =
      body.district !== undefined ? String(body.district).trim() : undefined;
    const upazila =
      body.upazila !== undefined ? String(body.upazila).trim() : undefined;
    const bio = body.bio !== undefined ? String(body.bio).trim() : undefined;
    const avatarUrl =
      body.avatarUrl !== undefined ? String(body.avatarUrl).trim() : undefined;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
        profile: {
          update: {
            ...(phone !== undefined ? { phone } : {}),
            ...(bloodGroup !== undefined ? { bloodGroup } : {}),
            ...(district !== undefined ? { district } : {}),
            ...(upazila !== undefined ? { upazila } : {}),
            ...(bio !== undefined ? { bio } : {}),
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

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
