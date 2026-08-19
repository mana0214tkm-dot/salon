"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const rawText = await response.text();
      let data: { error?: string } = {};

      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = {};
        }
      }

      if (!response.ok) {
        throw new Error(data?.error || "ログインに失敗しました");
      }

      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "ログインに失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f3ee] px-5 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-[32px] border border-stone-200 bg-white shadow-[0_28px_60px_rgba(46,36,28,0.12)] md:grid md:grid-cols-[1.05fr_0.95fr]">
        <div className="relative hidden min-h-[560px] md:block">
          <Image
            src="/photos/hero-real.jpg"
            alt="サロンの内観"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(27,23,20,0.18),rgba(27,23,20,0.42))]" />
          <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/25 bg-white/10 p-4 text-white backdrop-blur-sm">
            <p className="text-[10px] tracking-[0.22em] text-amber-200">LUMIÈRE ATELIER</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Your beauty, beautifully managed.</h2>
          </div>
        </div>

        <div className="flex flex-col justify-center bg-white">
          <div className="bg-[radial-gradient(circle_at_top_left,_#f8e6c8,_#fffaf6_55%,_#efe3d6_100%)] px-7 pb-8 pt-7">
            <p className="text-xs font-semibold tracking-[0.22em] text-amber-800">LUMIÈRE ATELIER</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900">管理者ログイン</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">予約確認・入金確認・スケジュール管理を行うための認証画面です。</p>
          </div>

          <form onSubmit={submit} className="px-7 pb-7 pt-6">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-stone-700">管理者パスワード</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-100"
                placeholder="password"
                autoComplete="current-password"
                required
              />
            </label>

            {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-full bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "ログイン中..." : "ログイン"}
            </button>

            <Link
              href="/admin/reset-password"
              className="mt-4 inline-flex w-full items-center justify-center text-sm text-stone-500 underline underline-offset-4 hover:text-stone-900"
            >
              パスワードを忘れた場合
            </Link>

            <Link
              href="/"
              className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50"
            >
              ホームへ戻る
            </Link>
          </form>
        </div>
      </div>
    </main>
  );
}
