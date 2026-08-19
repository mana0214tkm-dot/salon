"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function AdminResetPasswordPage() {
  const [resetToken, setResetToken] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);

    try {
      const response = await fetch("/api/admin/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, nextPassword, confirmation }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data?.error || "パスワードリセットに失敗しました");

      setResetToken("");
      setNextPassword("");
      setConfirmation("");
      setMessage("パスワードをリセットしました。新しいパスワードでログインしてください。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "パスワードリセットに失敗しました");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f3ee] px-5 py-10 text-stone-900">
      <div className="mx-auto max-w-xl">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">SECURITY</p>
          <h1 className="mt-2 text-3xl font-semibold">パスワードリセット</h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">管理者から発行されたリセットトークンを入力してください。</p>
        </div>

        <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">リセットトークン</span>
            <input type="password" value={resetToken} onChange={(event) => setResetToken(event.target.value)} autoComplete="off" required className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">新しいパスワード</span>
            <input type="password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} minLength={8} autoComplete="new-password" required className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">新しいパスワード（確認）</span>
            <input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={8} autoComplete="new-password" required className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100" />
          </label>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p>}

          <button type="submit" disabled={saving} className="w-full rounded-lg bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? "リセット中..." : "パスワードをリセット"}
          </button>
          <Link href="/admin/login" className="block w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-center text-sm font-medium text-stone-700 transition hover:bg-stone-50">
            管理者ログイン後に新しいトークンを生成
          </Link>
          <Link href="/admin/login" className="block text-center text-sm text-stone-500 underline underline-offset-4 hover:text-stone-900">
            ログイン画面へ戻る
          </Link>
        </form>
      </div>
    </main>
  );
}
