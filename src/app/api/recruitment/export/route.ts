import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireModeratorOrAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { error } = await requireModeratorOrAdmin();
  if (error) return error;

  const applications = await prisma.recruitmentApplication.findMany({
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "ID",
    "Name",
    "Email",
    "Phone",
    "Status",
    "SubmittedAt",
    "ReviewerNotes",
    "AnswersJSON",
  ];

  const escapeCsv = (val: string) =>
    `"${String(val || "").replace(/"/g, '""')}"`;

  const rows = applications.map((a) =>
    [
      a.id,
      a.applicantName,
      a.applicantEmail,
      a.applicantPhone,
      a.status,
      a.createdAt.toISOString(),
      a.reviewerNotes || "",
      a.answersJson,
    ]
      .map(escapeCsv)
      .join(",")
  );

  // Add UTF-8 BOM so Bengali text renders properly in Excel
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bouddha-chayangon-applicants.csv"`,
    },
  });
}
