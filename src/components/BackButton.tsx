"use client";

import { usePathname, useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  const pathname = usePathname();

  if (pathname === "/") {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="fixed left-4 top-4 z-50 rounded-full border border-stone-200 bg-white/90 px-4 py-2 text-sm font-medium text-stone-700 shadow-md backdrop-blur transition hover:bg-white"
      aria-label="前のページに戻る"
    >
      ← 戻る
    </button>
  );
}