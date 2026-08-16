import Link from "next/link";
import MyBookings from "@/components/MyBookings";

export default function BookingsPage() {
  return (
    <div className="min-h-screen bg-[#f8f3ee] text-stone-900">
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 rounded-[28px] bg-white p-6 shadow-[0_20px_40px_rgba(52,39,26,0.06)] ring-1 ring-stone-200 sm:p-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-stone-600 transition hover:text-amber-800">← ホームへ戻る</Link>
          <p className="mt-8 text-xs font-semibold tracking-[0.18em] text-amber-800">MY RESERVATIONS</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">予約の確認・変更</h1>
          <p className="mt-3 leading-relaxed text-stone-600">この端末で作成したご予約を確認、取り消しできます。<br />入金確認やご予約の変更もこちらからご対応いただけます。</p>
        </div>
        <MyBookings />
      </main>
    </div>
  );
}
