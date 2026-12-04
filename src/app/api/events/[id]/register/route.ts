import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import crypto from "crypto";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await context.params;
    const body = await req.json();
    const applicantName = String(body.applicantName || "").trim();
    const phone = String(body.phone || "").trim();
    const email = body.email ? String(body.email).trim() : null;
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!applicantName || !phone) {
      return NextResponse.json(
        { error: "Name and phone number are required." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event || !event.registrationOpen) {
      return NextResponse.json(
        { error: "Registration for this event is closed." },
        { status: 400 }
      );
    }

    const user = await getSessionUser();
    const ticketCode = `EVT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId,
        userId: user?.id ?? null,
        applicantName,
        phone,
        email,
        notes,
        ticketCode,
      },
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error("Event register error:", err);
    return NextResponse.json(
      { error: "Event registration failed." },
      { status: 500 }
    );
  }
}
