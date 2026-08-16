import Link from "next/link";
import Image from "next/image";

type ServiceProps = {
  id: string;
  name: string;
  description?: string;
  durationMin: number;
  priceCents: number;
  image?: string;
};

export default function ServiceCard({ id, name, description, durationMin, priceCents, image }: ServiceProps) {
  return (
    <article className="group overflow-hidden rounded-[26px] bg-white shadow-[0_20px_35px_rgba(52,39,26,0.07)] ring-1 ring-stone-200 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_45px_rgba(52,39,26,0.12)]">
      {image && (
        <div className="relative h-60 w-full overflow-hidden bg-stone-100">
          <Image src={image} alt={name} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/35 via-transparent to-transparent" />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold text-stone-900">{name}</h3>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-amber-800">POPULAR</span>
        </div>
        <p className="mt-2 min-h-12 text-sm leading-relaxed text-stone-600">{description}</p>
        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
          <div className="text-sm text-stone-500">約 {durationMin}分</div>
          <div className="text-lg font-semibold text-stone-900">¥{Math.round(priceCents / 100).toLocaleString()}</div>
        </div>
        <Link className="mt-5 inline-block w-full rounded-full bg-stone-900 px-4 py-3 text-center text-sm font-medium text-white transition hover:bg-amber-800" href={`/book/${id}`}>
          予約する
        </Link>
      </div>
    </article>
  );
}
