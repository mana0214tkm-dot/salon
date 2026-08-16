"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SERVICES } from "@/data/services";

type Booking = {
  id: string;
  serviceId: string;
  scheduledAt: string;
  status?: string;
  user?: { name?: string; email?: string };
  payment?: { paid?: boolean; amountCents?: number };
  service?: { name?: string; priceCents?: number; image?: string };
};

function loadBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const records = JSON.parse(localStorage.getItem("local_bookings") || "[]") as Booking[];
    return records.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  } catch {
    return [];
  }
}

function readGuestEmail(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem("guestUser");
    if (!raw) return null;
    const guest = JSON.parse(raw) as { email?: string };
    return guest.email || null;
  } catch {
    return null;
  }
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [loading, setLoading] = useState(() => readGuestEmail() !== null);

  useEffect(() => {
    const email = readGuestEmail();

    if (!email) {
      return;
    }

    let active = true;

    const fetchBookings = async () => {
      try {
        const response = await fetch(`/api/bookings?email=${encodeURIComponent(email)}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "予約の取得に失敗しました");
        if (active) {
          const list = Array.isArray(data.list) ? data.list : [];
          setBookings(list);
        }
      } catch {
        if (active) {
          setBookings(loadBookings());
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchBookings();

    return () => {
      active = false;
    };
  }, []);

  const cancel = async (id: string) => {
    if (!window.confirm("この予約を取り消しますか？")) return;

    const email = readGuestEmail();
    if (email) {
      try {
        const response = await fetch(`/api/bookings/${id}/cancel`, { method: "POST" });
        if (!response.ok) {
          throw new Error("キャンセルに失敗しました");
        }
        const updated = bookings.map((booking) => booking.id === id ? { ...booking, status: "CANCELLED" } : booking);
        setBookings(updated);
        return;
      } catch {
        const updated = bookings.map((booking) => booking.id === id ? { ...booking, status: "CANCELLED" } : booking);
        localStorage.setItem("local_bookings", JSON.stringify(updated));
        setBookings(updated);
        return;
      }
    }

    const updated = bookings.map((booking) => booking.id === id ? { ...booking, status: "CANCELLED" } : booking);
    localStorage.setItem("local_bookings", JSON.stringify(updated));
    setBookings(updated);
  };

  const activeBookings = bookings.filter((booking) => booking.status !== "CANCELLED");

  if (loading) {
    return <div className="rounded-2xl bg-white p-8 text-center text-sm text-stone-600 shadow-sm ring-1 ring-stone-200">予約を読み込み中…</div>;
  }

  if (activeBookings.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-stone-200">
        <p className="text-lg font-semibold">予約はまだありません</p>
        <p className="mt-2 text-sm text-stone-600">メニューから希望の施術と日時を選択できます。</p>
        <Link href="/services" className="mt-5 inline-block rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-white">メニューを見る</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activeBookings.map((booking) => {
        const service = SERVICES.find((item) => item.id === booking.serviceId) ?? booking.service;
        const paid = booking.payment?.paid;
        return (
          <article key={booking.id} className="rounded-[28px] bg-white p-5 shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200 sm:flex sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50">
                {service?.image ? (
                  <Image src={service.image} alt={service.name || "予約サービス"} fill sizes="80px" className="object-cover" />
                ) : null}
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-amber-800">PENDING RESERVATION</p>
                <h2 className="mt-2 text-xl font-semibold text-stone-900">{service?.name || "ご予約メニュー"}</h2>
                <p className="mt-2 text-stone-600">{new Date(booking.scheduledAt).toLocaleString("ja-JP", { dateStyle: "full", timeStyle: "short" })}</p>
                <p className="mt-1 text-sm text-stone-500">予約番号：{booking.id}</p>
                <p className="mt-3 text-sm font-medium text-stone-800">
                  請求額：¥{Math.round(((booking.payment?.amountCents ?? service?.priceCents ?? 0) / 100)).toLocaleString()}
                  <span className={paid ? "ml-2 text-emerald-700" : "ml-2 text-amber-800"}>{paid ? "お支払い済み" : "入金待ち"}</span>
                </p>
              </div>
            </div>
            <button type="button" onClick={() => cancel(booking.id)} className="mt-4 rounded-full border border-stone-300 px-4 py-2.5 text-sm text-stone-700 transition hover:border-red-700 hover:text-red-700 sm:mt-0">予約を取り消す</button>
          </article>
        );
      })}
    </div>
  );
}
