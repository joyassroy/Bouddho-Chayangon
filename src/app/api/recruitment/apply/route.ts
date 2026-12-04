import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const campaign = await prisma.recruitmentCampaign.findFirst({
      include: { fields: { where: { isActive: true }, orderBy: { order: "asc" } } },
      orderBy: { createdAt: "desc" },
    });

    if (!campaign || !campaign.isOpen) {
      return NextResponse.json(
        { error: "Member recruitment is currently closed." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const answers = (body.answers && typeof body.answers === "object"
      ? body.answers
      : {}) as Record<string, unknown>;

    // Validate required fields dynamically from Admin schema
    for (const field of campaign.fields) {
      const val = answers[field.fieldKey];
      if (field.isRequired) {
        if (field.type === "CHECKBOX") {
          if (val !== true) {
            return NextResponse.json(
              { error: `Required field missing: ${field.labelBn}` },
              { status: 400 }
            );
          }
        } else if (field.type === "MULTISELECT") {
          if (!Array.isArray(val) || val.length === 0) {
            return NextResponse.json(
              { error: `Required field missing: ${field.labelBn}` },
              { status: 400 }
            );
          }
        } else if (typeof val !== "string" || !val.trim()) {
          return NextResponse.json(
            { error: `Required field missing: ${field.labelBn}` },
            { status: 400 }
          );
        }
      }
    }

    // Extract standard summary fields cleanly regardless of exact dynamic keys
    const findByTypeOrKey = (keys: string[], type: string) => {
      for (const k of keys) {
        if (typeof answers[k] === "string" && String(answers[k]).trim()) {
          return String(answers[k]).trim();
        }
      }
      const matched = campaign.fields.find((f) => f.type === type);
      if (matched && typeof answers[matched.fieldKey] === "string") {
        return String(answers[matched.fieldKey]).trim();
      }
      return "";
    };

    const applicantName =
      findByTypeOrKey(
        ["applicant_name_bn", "applicant_name_en", "full_name", "name"],
        "TEXT"
      ) || "আবেদনকারী";
    const applicantEmail =
      findByTypeOrKey(["email"], "EMAIL").toLowerCase() || "no-email@provided.local";
    const applicantPhone =
      findByTypeOrKey(["mobile_no", "phone", "mobile"], "PHONE") || "N/A";

    const user = await getSessionUser();

    const application = await prisma.recruitmentApplication.create({
      data: {
        campaignId: campaign.id,
        userId: user?.id ?? null,
        applicantName,
        applicantEmail,
        applicantPhone,
        answersJson: JSON.stringify(answers),
        status: "PENDING",
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    console.error("Recruitment apply error:", err);
    return NextResponse.json(
      { error: "Failed to submit application." },
      { status: 500 }
    );
  }
}
