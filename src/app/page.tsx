import Image from "next/image";
import Link from "next/link";
import { SERVICES } from "@/data/services";
import ServiceCard from "@/components/ServiceCard";
import GuestAuth from "@/components/GuestAuth";

const galleryImages = [
  "/photos/hero-real.jpg",
  "/photos/cut-real.jpg",
  "/photos/color-real.jpg",
  "/photos/perm-real.jpg",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f8f3ee] text-stone-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-6 sm:py-7">
        <div className="flex items-center gap-4">
          <div className="grid size-12 place-items-center overflow-hidden rounded-full border border-amber-200 bg-white shadow-sm">
            <Image src="/logo.svg" alt="Lumière Atelier" width={42} height={42} className="object-cover" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Lumière Atelier</h1>
            <div className="text-[10px] tracking-[0.2em] text-stone-500 sm:text-xs">HAIR SALON</div>
          </div>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/" className="hidden text-sm text-stone-600 transition hover:text-stone-900 sm:block">ホーム</Link>
          <Link href="/services" className="text-sm text-stone-600 transition hover:text-stone-900">メニュー</Link>
          <Link href="/bookings" className="hidden text-sm text-stone-600 transition hover:text-stone-900 sm:block">予約確認</Link>
          <div className="hidden sm:block"><GuestAuth /></div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-6">
        <section className="relative mb-16 overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_top_left,_#f8e5d0,_#f7efe7_30%,_#1d1916_75%)] shadow-[0_30px_60px_rgba(44,29,21,0.12)]">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(250,243,238,0.1),rgba(18,15,13,0.6))]" />
          <div className="relative grid gap-8 px-6 py-8 md:grid-cols-[1.05fr_0.95fr] md:px-10 md:py-10">
            <div className="flex flex-col justify-center text-stone-50 md:p-4">
              <p className="mb-4 text-xs font-semibold tracking-[0.24em] text-amber-200">LUXURY HAIR ARTISTRY</p>
              <h2 className="max-w-lg text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-5xl">
                私らしさが、<br />もっと輝く。
              </h2>
              <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.2em] text-amber-100/90">Tailored beauty for your rhythm</p>
              <p className="mt-5 max-w-md text-base leading-relaxed text-stone-200">
                カウンセリングから仕上げまで、あなたのライフスタイルに寄り添うヘアスタイルをご提案します。
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link className="rounded-full bg-amber-400 px-5 py-3 font-semibold text-stone-950 transition hover:bg-amber-300" href="/services">予約する</Link>
                <Link className="rounded-full border border-white/40 bg-white/5 px-5 py-3 font-medium text-white transition hover:bg-white/10" href="/services">メニューを見る</Link>
              </div>

              <div className="mt-8 grid max-w-md gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-white/8 p-3 backdrop-blur-sm">
                  <div className="text-2xl font-semibold text-amber-200">5.0</div>
                  <div className="mt-1 text-xs text-stone-200">Google評価</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/8 p-3 backdrop-blur-sm">
                  <div className="text-2xl font-semibold text-amber-200">8+</div>
                  <div className="mt-1 text-xs text-stone-200">年の経験</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/8 p-3 backdrop-blur-sm">
                  <div className="text-2xl font-semibold text-amber-200">1,200</div>
                  <div className="mt-1 text-xs text-stone-200">ご来店数</div>
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="relative h-[420px] w-full max-w-[520px] overflow-hidden rounded-[28px] border border-white/20 shadow-[0_35px_60px_rgba(10,10,10,0.25)]">
                <Image src="/photos/hero-real.jpg" alt="サロンの内観" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
              <div className="absolute -left-2 top-8 rounded-2xl border border-stone-200 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm">
                <p className="text-[10px] tracking-[0.2em] text-stone-500">SIGNATURE</p>
                <p className="mt-1 text-lg font-semibold text-stone-900">定番カット</p>
                <p className="text-sm text-stone-600">¥5,500</p>
              </div>
              <div className="absolute -bottom-2 right-2 rounded-2xl border border-stone-200 bg-[#1a1714] px-4 py-3 text-white shadow-lg">
                <p className="text-[10px] tracking-[0.2em] text-amber-200">OPEN</p>
                <p className="mt-1 text-sm font-medium">10:00 - 19:00</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <div className="mb-7 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-amber-800">POPULAR SERVICES</p>
              <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">人気メニュー</h3>
            </div>
            <Link href="/services" className="text-sm font-medium text-amber-800 underline-offset-4 transition hover:underline">すべて見る</Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {SERVICES.map((s) => (
              <ServiceCard key={s.id} id={s.id} name={s.name} description={s.description} durationMin={s.durationMin} priceCents={s.priceCents} image={s.image} />
            ))}
          </div>
        </section>

        <section className="mb-16 rounded-[30px] bg-white p-7 shadow-[0_25px_50px_rgba(45,37,31,0.08)] ring-1 ring-stone-200 sm:p-9">
          <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">OUR STYLE</p>
              <h3 className="mt-2 text-2xl font-semibold">あなたの理想を、リアルに。</h3>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-stone-600">ダメージケアやヘアセットのこだわりを大切にしながら、毎日使いやすいスタイルを提案します。</p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl bg-[#f9f4ef] p-5">
              <div className="mb-4 rounded-xl bg-white p-3 text-2xl shadow-sm">✦</div>
              <h4 className="text-lg font-semibold">細やかなカウンセリング</h4>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">髪質やライフスタイルを伺い、似合う形をご一緒に見つけます。</p>
            </div>
            <div className="rounded-2xl bg-[#f9f4ef] p-5">
              <div className="mb-4 rounded-xl bg-white p-3 text-2xl shadow-sm">◎</div>
              <h4 className="text-lg font-semibold">自然で上品な仕上がり</h4>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">毎日楽に整えられる、ほどよく立体感のある雰囲気を作ります。</p>
            </div>
            <div className="rounded-2xl bg-[#f9f4ef] p-5">
              <div className="mb-4 rounded-xl bg-white p-3 text-2xl shadow-sm">☼</div>
              <h4 className="text-lg font-semibold">こだわりのケア</h4>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">トリートメントやカラー後のケアも丁寧で、長く美しい状態を保ちます。</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <div className="mb-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">GALLERY</p>
            <h3 className="mt-2 text-2xl font-semibold">サロンの雰囲気</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {galleryImages.map((image, index) => (
              <div key={image} className="group relative h-72 overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-sm">
                <Image src={image} alt={`サロンイメージ ${index + 1}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/40 via-transparent to-transparent" />
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16 grid gap-5 rounded-[30px] bg-[#1b1714] p-7 text-stone-50 shadow-[0_25px_50px_rgba(25,20,18,0.2)] sm:grid-cols-3 sm:p-9">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-amber-300">OPENING HOURS</p>
            <p className="mt-3 text-2xl font-semibold">10:00 — 19:00</p>
            <p className="mt-2 text-sm text-stone-300">最終受付 17:00 ／ 月曜定休</p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-amber-300">ACCESS</p>
            <p className="mt-3 text-lg font-semibold">Sample City, 1-2-3</p>
            <p className="mt-2 text-sm text-stone-300">Sample Station 徒歩5分</p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-amber-300">BOOKING</p>
            <p className="mt-3 text-lg font-semibold">オンラインで24時間受付</p>
            <Link href="/services" className="mt-2 inline-block text-sm font-medium text-amber-300 hover:underline">日時を選択する →</Link>
          </div>
        </section>

        <section className="mb-10 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">FAQ</p>
          <h3 className="mt-2 text-2xl font-semibold">よくあるご質問</h3>
          <div className="mt-5 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white px-5 sm:px-6">
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-900">予約はいつ確定しますか？<span aria-hidden="true" className="text-xl text-amber-800 transition group-open:rotate-45">＋</span></summary>
              <p className="pr-8 pt-3 text-sm leading-relaxed text-stone-600">銀行振込の入金確認後に予約確定となります。確認状況は予約確認ページからご確認いただけます。</p>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-900">メニューを迷っています。<span aria-hidden="true" className="text-xl text-amber-800 transition group-open:rotate-45">＋</span></summary>
              <p className="pr-8 pt-3 text-sm leading-relaxed text-stone-600">予約時の備考欄にご希望やお悩みをご記入ください。当日のカウンセリングで、髪の状態に合わせてご提案します。</p>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-900">予約の変更・キャンセルはできますか？<span aria-hidden="true" className="text-xl text-amber-800 transition group-open:rotate-45">＋</span></summary>
              <p className="pr-8 pt-3 text-sm leading-relaxed text-stone-600">予約内容の変更やキャンセルをご希望の場合は、お早めにサロンまでご連絡ください。</p>
            </details>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-sm text-stone-500 sm:px-6">
        © {new Date().getFullYear()} Lumière Atelier — 〒000-0000 Sample City
      </footer>
    </div>
  );
}
