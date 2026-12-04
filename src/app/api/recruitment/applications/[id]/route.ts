import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateMemberCode, requireModeratorOrAdmin } from "@/lib/api-helpers";

const VALID_STATUS = new Set([
  "PENDING",
  "SHORTLISTED",
  "INTERVIEW",
  "APPROVED",
  "REJECTED",
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: reviewer, error } = await requireModeratorOrAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status ? String(body.status).toUpperCase() : undefined;

    if (status && !VALID_STATUS.has(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const existingApp = await prisma.recruitmentApplication.findUnique({
      where: { id },
    });
    if (!existingApp) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    let linkedUserId = existingApp.userId;

    // One-click Approve -> automatically provision or upgrade User + MemberProfile
    if (status === "APPROVED") {
      let answers: Record<string, unknown> = {};
      try {
        answers = JSON.parse(existingApp.answersJson);
      } catch {
        answers = {};
      }

      const email = existingApp.applicantEmail.toLowerCase();
      let targetUser = linkedUserId
        ? await prisma.user.findUnique({
            where: { id: linkedUserId },
            include: { profile: true },
          })
        : email.includes("@") && !email.endsWith(".local")
          ? await prisma.user.findUnique({
              where: { email },
              include: { profile: true },
            })
          : null;

      const bloodGroup =
        typeof answers.blood_group === "string" ? answers.blood_group : null;
      const upazila =
        typeof answers.area_upazila === "string"
          ? answers.area_upazila
          : typeof answers.present_address === "string"
            ? answers.present_address.slice(0, 60)
            : null;
      const wing =
        typeof answers.preferred_wing === "string"
          ? answers.preferred_wing
          : "সাধারণ সদস্য";
      const avatarUrl =
        typeof answers.applicant_photo === "string"
          ? answers.applicant_photo
          : typeof answers.photo_upload === "string"
            ? answers.photo_upload
            : null;

      if (!targetUser) {
        const count = await prisma.memberProfile.count();
        const tempPassHash = await bcrypt.hash("Member@2026", 10);
        const safeEmail =
          email.includes("@") && !email.endsWith(".local")
            ? email
            : `member-${Date.now().toString(36)}@bouddhochayangon.org`;

        targetUser = await prisma.user.create({
          data: {
            name: existingApp.applicantName,
            email: safeEmail,
            passwordHash: tempPassHash,
            role: "MEMBER",
            avatarUrl,
            profile: {
              create: {
                memberCode: generateMemberCode(count + 201),
                designation: "সক্রিয় সদস্য",
                designationEn: "Active Member",
                wing,
                phone: existingApp.applicantPhone,
                bloodGroup,
                upazila,
                status: "ACTIVE",
              },
            },
          },
          include: { profile: true },
        });
      } else if (!targetUser.profile) {
        const count = await prisma.memberProfile.count();
        await prisma.memberProfile.create({
          data: {
            userId: targetUser.id,
            memberCode: generateMemberCode(count + 201),
            designation: "সক্রিয় সদস্য",
            designationEn: "Active Member",
            wing,
            phone: existingApp.applicantPhone,
            bloodGroup,
            upazila,
            status: "ACTIVE",
          },
        });
      } else {
        await prisma.memberProfile.update({
          where: { userId: targetUser.id },
          data: {
            status: "ACTIVE",
            wing,
            ...(bloodGroup ? { bloodGroup } : {}),
            ...(upazila ? { upazila } : {}),
          },
        });
      }

      linkedUserId = targetUser.id;
    }

    const updated = await prisma.recruitmentApplication.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(body.reviewerNotes !== undefined
          ? { reviewerNotes: String(body.reviewerNotes) }
          : {}),
        reviewedById: reviewer!.id,
        userId: linkedUserId,
      },
      include: {
        reviewedBy: { select: { name: true } },
      },
    });

    return NextResponse.json({ application: updated });
  } catch (err) {
    console.error("Update application error:", err);
    return NextResponse.json(
      { error: "Failed to update application." },
      { status: 500 }
    );
  }
}
