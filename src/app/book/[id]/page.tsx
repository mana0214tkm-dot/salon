"use client";import Image from "next/image";
import Link from "next/link";import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SERVICES } from "@/data/services";
import GuestAuth from "@/components/GuestAuth";
import BookingCalendar from "@/components/BookingCalendar";

export default function BookingPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const service = SERVICES.find((s) => s.id === params?.id);
  const [guest] = useState(() => {
    if (typeof window === "undefined") return { name: "", email: "" };
    try {
      const stored = JSON.parse(localStorage.getItem("guestUser") || "{}");
      return {
        name: typeof stored.name === "string" ? stored.name : "",
        email: typeof stored.email === "string" ? stored.email : "",
      };
    } catch {
      return { name: "", email: "" };
    }
  });
  const [name, setName] = useState(guest.name);
  const [email, setEmail] = useState(guest.email);
  const [datetime, setDatetime] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!service) return <div className="p-8">サービスが見つかりません。</div>;

  const saveBookingForConfirmation = (id: string) => {
    const key = "local_bookings";
    const booking = {
      id,
      serviceId: service.id,
      scheduledAt: datetime,
      user: { email, name },
      note,
      payment: { method: "BANK_TRANSFER", paid: false, amountCents: service.priceCents },
      createdAt: new Date().toISOString(),
      status: "PENDING",
    };
    const existing = JSON.parse(localStorage.getItem(key) || "[]") as { id: string }[];
    localStorage.setItem(key, JSON.stringify([...existing.filter((item) => item.id !== id), booking]));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email || !datetime) {
      setError("お名前、メールアドレス、日時を入力してください");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("メールアドレスの形式をご確認ください");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userEmail: email,
          userName: name,
          serviceId: service.id,
          scheduledAt: datetime,
          note,
          amountCents: service.priceCents,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status >= 500) {
          const localId = `local-${Date.now()}`;
          saveBookingForConfirmation(localId);
          router.push(`/book/confirmed?bookingId=${localId}`);
          return;
        }
        setError(data?.error || "予約に失敗しました");
        return;
      }
      saveBookingForConfirmation(data.booking.id);
      router.push(`/book/confirmed?bookingId=${data.booking.id}`);
    } catch (err: unknown) {
      // If the API is unavailable, fall back to saving the booking locally in localStorage
      console.warn('Booking API failed, falling back to localStorage', err);
      try {
        const localId = `local-${Date.now()}`;
        saveBookingForConfirmation(localId);

        // redirect to confirmation page with local booking id
        router.push(`/book/confirmed?bookingId=${localId}`);
        return;
      } catch (localErr) {
        setError('ローカル保存に失敗しました');
        console.error(localErr);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f3ee] text-stone-900">
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-12">
        <div className="mb-7 flex items-center justify-between gap-3">
          <Link href="/services" className="text-sm font-medium text-stone-600 transition hover:text-amber-800">← メニューに戻る</Link>
          <GuestAuth />
        </div>

        <div className="mb-8 overflow-hidden rounded-[30px] bg-[radial-gradient(circle_at_top_left,_#f4dfc6,_#f8f3ee_55%,_#efe4d9_100%)] p-6 ring-1 ring-stone-200 shadow-[0_24px_50px_rgba(52,39,26,0.08)] sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-amber-800">ONLINE RESERVATION</p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{service.name} のご予約</h2>
              <p className="mt-2 max-w-xl text-stone-600">日時を選択して、ご予約内容をご入力ください。ご希望に合わせて丁寧にご対応いたします。</p>
            </div>
            <div className="flex items-center gap-3 rounded-full border border-stone-200 bg-white/80 px-3 py-2 text-sm text-stone-700 backdrop-blur-sm">
              <span className="inline-flex size-2.5 rounded-full bg-emerald-500" />
              予約受付中
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <section className="rounded-[30px] bg-white p-5 shadow-[0_20px_40px_rgba(52,39,26,0.06)] ring-1 ring-stone-200 sm:p-7">
            <div className="mb-6 flex items-center gap-3 rounded-[24px] border border-stone-200 bg-[#faf5f1] p-3">
              <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <Image src={service.image} alt={service.name} fill sizes="80px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-stone-500">SELECTED SERVICE</p>
                <h3 className="mt-1 text-xl font-semibold text-stone-900">{service.name}</h3>
                <p className="text-sm text-stone-600">約 {service.durationMin} 分 / ¥{Math.round(service.priceCents / 100).toLocaleString()}</p>
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-2 text-xs font-medium text-stone-600">
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800">STEP 1</span>
              <span className="rounded-full bg-stone-100 px-2.5 py-1">日時選択</span>
              <span className="rounded-full bg-stone-100 px-2.5 py-1">情報入力</span>
            </div>

            <h3 className="mb-4 text-lg font-semibold">1. ご希望日時</h3>
            <BookingCalendar value={datetime} onChange={setDatetime} />
            {datetime && <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-950">選択中：{new Date(datetime).toLocaleString("ja-JP", { dateStyle: "long", timeStyle: "short" })}</p>}

            <h3 className="mb-4 mt-8 text-lg font-semibold">2. お客様情報</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block md:col-span-1">
                <div className="mb-1.5 text-sm font-medium">お名前 <span className="text-amber-800">必須</span></div>
                <input autoComplete="name" required className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-100" value={name} onChange={(e) => setName(e.target.value)} />
              </label>

              <label className="block md:col-span-1">
                <div className="mb-1.5 text-sm font-medium">メールアドレス <span className="text-amber-800">必須</span></div>
                <input type="email" autoComplete="email" required className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-100" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
            </div>

            <label className="mt-4 block">
              <div className="mb-1.5 text-sm font-medium">備考 <span className="font-normal text-stone-500">（任意）</span></div>
              <textarea rows={5} placeholder="ご要望やご相談があればご記入ください" className="w-full resize-none rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-100" value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
          </section>

          <aside className="h-fit rounded-[30px] bg-[#1b1714] p-5 text-stone-50 shadow-[0_20px_40px_rgba(27,23,20,0.25)] sm:p-6 xl:sticky xl:top-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-300">RESERVATION SUMMARY</p>
            <h3 className="mt-4 text-2xl font-semibold">{service.name}</h3>
            <div className="mt-5 space-y-3 border-y border-stone-700 py-5 text-sm text-stone-300">
              <div className="flex justify-between gap-3"><span>所要時間</span><span className="text-white">約 {service.durationMin} 分</span></div>
              <div className="flex justify-between gap-3"><span>料金</span><span className="text-white">¥{Math.round(service.priceCents / 100).toLocaleString()}</span></div>
              <div><span>ご予約日時</span><p className="mt-1 font-medium text-white">{datetime ? new Date(datetime).toLocaleString("ja-JP", { dateStyle: "medium", timeStyle: "short" }) : "日時を選択してください"}</p></div>
            </div>
            {error && <div role="alert" className="mt-4 rounded-xl bg-red-950/60 px-3 py-2 text-sm text-red-200">{error}</div>}
            <button type="submit" className="mt-5 w-full rounded-full bg-amber-400 px-5 py-3 font-semibold text-stone-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50" disabled={loading}>
              {loading ? "予約を送信中…" : "この内容で予約する"}
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-stone-400">送信後、銀行振込のご案内を表示します。入金確認後に予約確定となります。</p>
          </aside>
        </form>
      </main>
    </div>
  );
}
