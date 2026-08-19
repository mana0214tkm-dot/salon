import { NextResponse } from "next/server";
import { generateAdminResetToken, isRequestAuthorized } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isRequestAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ token: generateAdminResetToken() });
}