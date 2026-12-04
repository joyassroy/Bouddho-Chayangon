import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Public account sign-up is disabled. Please apply via /join." },
    { status: 403 }
  );
}
