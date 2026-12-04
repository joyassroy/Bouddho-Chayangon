import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";
import { slugify } from "@/lib/utils";

const VALID_TYPES = new Set([
  "TEXT",
  "TEXTAREA",
  "EMAIL",
  "PHONE",
  "SELECT",
  "MULTISELECT",
  "RADIO",
  "RADIO_WITH_OTHER",
  "DATE",
  "FILE",
  "CHECKBOX",
]);

export async function POST(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  try {
    const body = await req.json();
    const campaign = await prisma.recruitmentCampaign.findFirst({
      orderBy: { createdAt: "desc" },
    });
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    }

    const labelBn = String(body.labelBn || "").trim();
    const labelEn = String(body.labelEn || labelBn).trim();
    const type = String(body.type || "TEXT").toUpperCase();

    if (!labelBn || !VALID_TYPES.has(type)) {
      return NextResponse.json(
        { error: "Valid label and field type are required." },
        { status: 400 }
      );
    }

    const count = await prisma.recruitmentField.count({
      where: { campaignId: campaign.id },
    });

    const baseKey = slugify(body.fieldKey || labelEn || labelBn).replace(/-/g, "_");
    const fieldKey = `${baseKey}_${Date.now().toString(36).slice(-4)}`;

    const optionsArr = Array.isArray(body.options)
      ? body.options.map((x: unknown) => String(x).trim()).filter(Boolean)
      : typeof body.optionsText === "string"
        ? body.optionsText
            .split(",")
            .map((x: string) => x.trim())
            .filter(Boolean)
        : [];

    const field = await prisma.recruitmentField.create({
      data: {
        campaignId: campaign.id,
        fieldKey,
        labelBn,
        labelEn,
        placeholderBn: body.placeholderBn ? String(body.placeholderBn) : null,
        placeholderEn: body.placeholderEn ? String(body.placeholderEn) : null,
        helpTextBn: body.helpTextBn ? String(body.helpTextBn) : null,
        helpTextEn: body.helpTextEn ? String(body.helpTextEn) : null,
        type,
        optionsJson: optionsArr.length ? JSON.stringify(optionsArr) : null,
        isRequired: Boolean(body.isRequired),
        isActive: body.isActive !== false,
        order: typeof body.order === "number" ? body.order : count + 1,
      },
    });

    return NextResponse.json({ field }, { status: 201 });
  } catch (err) {
    console.error("Create recruitment field error:", err);
    return NextResponse.json(
      { error: "Failed to add form field." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  try {
    const body = await req.json();

    // Batch reorder support: { reorder: [{ id, order }] }
    if (Array.isArray(body.reorder)) {
      await prisma.$transaction(
        body.reorder.map((item: { id: string; order: number }) =>
          prisma.recruitmentField.update({
            where: { id: item.id },
            data: { order: Number(item.order) },
          })
        )
      );
      return NextResponse.json({ ok: true });
    }

    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Field id required." }, { status: 400 });
    }

    const optionsArr =
      body.optionsText !== undefined
        ? String(body.optionsText)
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
        : Array.isArray(body.options)
          ? body.options.map((x: unknown) => String(x).trim()).filter(Boolean)
          : undefined;

    const updated = await prisma.recruitmentField.update({
      where: { id },
      data: {
        ...(body.labelBn !== undefined ? { labelBn: String(body.labelBn) } : {}),
        ...(body.labelEn !== undefined ? { labelEn: String(body.labelEn) } : {}),
        ...(body.placeholderBn !== undefined
          ? { placeholderBn: body.placeholderBn ? String(body.placeholderBn) : null }
          : {}),
        ...(body.placeholderEn !== undefined
          ? { placeholderEn: body.placeholderEn ? String(body.placeholderEn) : null }
          : {}),
        ...(body.helpTextBn !== undefined
          ? { helpTextBn: body.helpTextBn ? String(body.helpTextBn) : null }
          : {}),
        ...(body.type !== undefined && VALID_TYPES.has(String(body.type).toUpperCase())
          ? { type: String(body.type).toUpperCase() }
          : {}),
        ...(optionsArr !== undefined
          ? { optionsJson: optionsArr.length ? JSON.stringify(optionsArr) : null }
          : {}),
        ...(body.isRequired !== undefined ? { isRequired: Boolean(body.isRequired) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.order !== undefined ? { order: Number(body.order) } : {}),
      },
    });

    return NextResponse.json({ field: updated });
  } catch (err) {
    console.error("Update recruitment field error:", err);
    return NextResponse.json(
      { error: "Failed to update form field." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const { error } = await requireModeratorOrAdmin(true);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Field id required." }, { status: 400 });
  }
  await prisma.recruitmentField.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
