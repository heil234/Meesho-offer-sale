import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { promoTiles } from '@/data/banners';

/** Category promotion cards; swipeable row on mobile, 3-up grid on larger screens. */
export default function PromoTiles() {
  return (
    <ul className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0">
      {promoTiles.map((t) => (
        <li key={t.id} className="w-[78%] shrink-0 snap-start xs:w-[68%] sm:w-auto">
          <Link to={t.to} className="group relative block overflow-hidden rounded-2xl">
            <img
              src={t.image}
              alt=""
              width="600"
              height="340"
              loading="lazy"
              className="aspect-[30/17] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            {Array.isArray(t.art) ? t.art.map(({ src, position }) => (
              <img
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="pointer-events-none absolute rounded-xl border-2 border-white/90 object-cover shadow-lift transition duration-500 group-hover:scale-[1.03]"
                style={position}
              />
            )) : t.art && (
              <img
                src={t.art}
                alt=""
                aria-hidden="true"
                width="600"
                height="340"
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            )}
            <div className="absolute inset-y-0 left-0 flex w-1/2 flex-col justify-center p-4 lg:p-6">
              <p className="text-base font-extrabold leading-tight text-ink lg:text-xl">{t.title}</p>
              <p className="mt-1 text-sm font-bold text-primary lg:text-base">{t.subtitle}</p>
              <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white transition group-hover:gap-2">
                Shop Now <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
