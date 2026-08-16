"use client";
import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { SERVICES } from "@/data/services";
import InvoiceCard from "@/components/InvoiceCard";

type LocalBooking = {
  id: string;
  serviceId: string;
  scheduledAt: string;
  createdAt?: string;
  user?: { name?: string; email?: string };
  payment?: { amountCents?: number; paid?: boolean };
};

export default function ConfirmedPage() {
  const [confirmation] = useState(() => {
    if (typeof window === "undefined") return { bookingId: null as string | null, booking: null as LocalBooking | null };
    const bookingId = new URLSearchParams(window.location.search).get("bookingId");
    if (!bookingId) return { bookingId, booking: null };
    try {
      const existing = JSON.parse(localStorage.getItem("local_bookings") || "[]") as LocalBooking[];
      return { bookingId, booking: existing.find((booking) => booking.id === bookingId) || null };
    } catch {
      return { bookingId, booking: null };
    }
  });
  const bookingId = confirmation.bookingId;
  const localBooking = confirmation.booking;

  const service = localBooking ? SERVICES.find((s) => s.id === localBooking.serviceId) : null;

  return (
    <div className="min-h-screen bg-[#f8f3ee] text-stone-900">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="overflow-hidden rounded-[32px] bg-white shadow-[0_25px_50px_rgba(45,37,31,0.08)] ring-1 ring-stone-200">
          <div className="bg-[radial-gradient(circle_at_top_left,_#f4dfc6,_#f8f3ee_55%,_#efe4d9_100%)] px-6 py-7 sm:px-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">RESERVATION CONFIRMED</p>
            <h2 className="mt-3 text-3xl font-semibold">ご予約が完了しました</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-600">以下の情報で予約を受け付けました。銀行振込にてお支払いください。入金確認後、予約を確定します。</p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {bookingId?.startsWith("local-") && <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-950">現在はサーバー接続がないため、この端末に予約内容を保存しました。共有予約として運用するにはデータベース接続が必要です。</div>}

            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[28px] border border-stone-200 bg-stone-50 p-4">
                <div className="text-sm text-stone-700">予約ID</div>
                <div className="mt-2 rounded-xl bg-white p-3 font-mono text-sm text-stone-900">{bookingId ?? "（URLパラメータがありません）"}</div>
              </div>

              {localBooking && service && (
                <div className="rounded-[28px] border border-stone-200 bg-stone-50 p-4">
                  <div className="text-sm text-stone-700">選択中の施術</div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-stone-200 bg-white">
                      <Image src={service.image} alt={service.name} fill sizes="64px" className="object-cover" />
                    </div>
                    <div>
                      <div className="text-base font-semibold text-stone-900">{service.name}</div>
                      <div className="text-sm text-stone-600">約 {service.durationMin} 分</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {localBooking && (
              <div className="rounded-[28px] border border-stone-200 bg-stone-50 p-4">
                <div className="text-sm text-stone-700">予約内容</div>
                <div className="mt-3 space-y-2 text-sm text-stone-700">
                  <div className="flex justify-between gap-4"><span>サービス</span><span className="font-medium text-stone-900">{service?.name || localBooking.serviceId}</span></div>
                  <div className="flex justify-between gap-4"><span>日時</span><span className="font-medium text-stone-900">{new Date(localBooking.scheduledAt).toLocaleString()}</span></div>
                  <div className="flex justify-between gap-4"><span>お支払い</span><span className="font-medium text-stone-900">¥{Math.round((localBooking.payment?.amountCents || 0) / 100).toLocaleString()}</span></div>
                </div>
              </div>
            )}

            {localBooking && <div className="mb-2"><InvoiceCard booking={localBooking} /></div>}

            <div className="flex flex-wrap gap-3">
              <Link href="/" className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition hover:border-amber-800 hover:text-amber-800">ホームへ戻る</Link>
              <Link href="/bookings" className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-amber-800">予約を確認する</Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
