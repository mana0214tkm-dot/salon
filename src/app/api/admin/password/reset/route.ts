import { NextResponse } from "next/server";
import { resetAdminPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const resetToken = typeof body?.resetToken === "string" ? body.resetToken : "";
    const nextPassword = typeof body?.nextPassword === "string" ? body.nextPassword : "";
    const confirmation = typeof body?.confirmation === "string" ? body.confirmation : "";

    if (nextPassword.length < 8) {
      return NextResponse.json({ error: "新しいパスワードは8文字以上にしてください" }, { status: 400 });
    }
    if (nextPassword !== confirmation) {
      return NextResponse.json({ error: "新しいパスワードが一致しません" }, { status: 400 });
    }
    if (!resetAdminPassword(resetToken, nextPassword)) {
      return NextResponse.json({ error: "リセットトークンが正しくありません" }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "パスワードリセットに失敗しました" }, { status: 400 });
  }
}
