import ServiceCard from "@/components/ServiceCard";
import { SERVICES } from "@/data/services";

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#f8f3ee] text-stone-900">
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_top_left,_#f4dfc6,_#f8f3ee_55%,_#efe4d9_100%)] p-6 shadow-[0_20px_40px_rgba(52,39,26,0.08)] ring-1 ring-stone-200 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-amber-800">SERVICE MENU</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">メニューを選んで予約する</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-stone-600">施術内容と所要時間をご確認のうえ、ご希望のメニューをお選びください。<br />髪質やライフスタイルに合わせて、最適なスタイルをご提案します。</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {SERVICES.map((s) => (
            <ServiceCard key={s.id} id={s.id} name={s.name} description={s.description} durationMin={s.durationMin} priceCents={s.priceCents} image={s.image} />
          ))}
        </div>
      </main>
    </div>
  );
}
