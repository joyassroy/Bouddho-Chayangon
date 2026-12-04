import { NextResponse } from "next/server";
import { getSessionUser, isAdminRole, isStrictAdmin } from "./auth";

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  return { user, error: null };
}

export async function requireModeratorOrAdmin(strict = false) {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  const allowed = strict ? isStrictAdmin(user.role) : isAdminRole(user.role);
  if (!allowed) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      ),
    };
  }
  return { user, error: null };
}

export function generateMemberCode(seq?: number) {
  const year = new Date().getFullYear();
  const num = seq ?? Math.floor(1000 + Math.random() * 8999);
  return `BC-${year}-${String(num).padStart(4, "0")}`;
}
