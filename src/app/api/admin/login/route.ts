import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, getConfiguredAdminPassword, signAdminToken } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const password = typeof body?.password === "string" ? body.password : "";

    const configuredPassword = getConfiguredAdminPassword();
    if (!configuredPassword || password !== configuredPassword) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, signAdminToken(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid login request" }, { status: 400 });
  }
}
