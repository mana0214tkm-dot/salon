"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminPasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const generateResetToken = async () => {
    setError(null);
    setResetToken(null);
    setGenerating(true);
    try {
      const response = await fetch("/api/admin/password/reset-token", { method: "POST" });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          router.push("/admin/login");
          return;
        }
        throw new Error(data?.error || "トークン生成に失敗しました");
      }
      setResetToken(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "トークン生成に失敗しました");
    } finally {
      setGenerating(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);

    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, nextPassword, confirmation }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.push("/admin/login");
          return;
        }
        throw new Error(data?.error || "パスワード変更に失敗しました");
      }

      setCurrentPassword("");
      setNextPassword("");
      setConfirmation("");
      setMessage("パスワードを変更しました。次回から新しいパスワードでログインしてください。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "パスワード変更に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f3ee] px-5 py-10 text-stone-900">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">SECURITY</p>
            <h1 className="mt-2 text-3xl font-semibold">パスワード変更</h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/admin")}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700"
          >
            予約一覧へ戻る
          </button>
        </div>

        <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">現在のパスワード</span>
            <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100" />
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
            {saving ? "変更中..." : "パスワードを変更"}
          </button>

          <div className="border-t border-stone-200 pt-5">
            <button type="button" onClick={() => void generateResetToken()} disabled={generating} className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60">
              {generating ? "生成中..." : "リセットトークンを生成"}
            </button>
            {resetToken && <p className="mt-3 break-all rounded-lg bg-amber-50 px-3 py-2 text-xs text-stone-700">新しいトークン: {resetToken}</p>}
          </div>
        </form>
      </div>
    </main>
  );
}
