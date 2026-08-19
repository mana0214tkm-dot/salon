import { NextResponse } from "next/server";
import { changeAdminPassword, isRequestAuthorized } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isRequestAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const nextPassword = typeof body?.nextPassword === "string" ? body.nextPassword : "";
    const confirmation = typeof body?.confirmation === "string" ? body.confirmation : "";

    if (nextPassword.length < 8) {
      return NextResponse.json({ error: "新しいパスワードは8文字以上にしてください" }, { status: 400 });
    }
    if (nextPassword !== confirmation) {
      return NextResponse.json({ error: "新しいパスワードが一致しません" }, { status: 400 });
    }
    if (!changeAdminPassword(currentPassword, nextPassword)) {
      return NextResponse.json({ error: "現在のパスワードが正しくありません" }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "パスワード変更に失敗しました" }, { status: 400 });
  }
}
