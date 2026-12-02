import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { heroBanners } from '@/data/banners';

const AUTOPLAY_MS = 5000;

/**
 * Auto-rotating hero carousel. Desktop uses a wide 3:1 art crop with text on
 * the left; mobile uses a taller dedicated artwork with text on top.
 */
export default function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const count = heroBanners.length;

  const go = useCallback((i) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="group relative overflow-hidden rounded-none bg-[#542b4d] shadow-lift sm:rounded-3xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {heroBanners.map((b, i) => (
          <div
            key={b.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${b.title}`}
            aria-hidden={i !== index}
            className="relative w-full shrink-0"
          >
            <picture>
              <source media="(min-width: 768px)" srcSet={b.desktop} width="1440" height="480" />
              <img
                src={b.mobile}
                alt=""
                width="720"
                height="560"
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchpriority={i === 0 ? 'high' : 'auto'}
                className="block h-[285px] w-full object-cover object-[center_38%] md:h-[300px] md:object-[right_42%]"
              />
            </picture>
            {b.artMobile.map(({ src, position }) => (
              <img
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                loading={i === 0 ? 'eager' : 'lazy'}
                className="pointer-events-none absolute block md:hidden"
                style={position}
              />
            ))}
            {b.artDesktop.map(({ src, position }) => (
              <img
                key={src}
                src={src}
                alt=""
                aria-hidden="true"
                loading={i === 0 ? 'eager' : 'lazy'}
                className="pointer-events-none absolute hidden md:block"
                style={position}
              />
            ))}
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#2d172c]/90 via-[#542b4d]/35 to-transparent p-5 xs:p-6 md:w-[62%] md:justify-center md:bg-gradient-to-r md:from-[#2d172c]/95 md:via-[#542b4d]/65 md:to-transparent md:p-10 lg:p-14">
              <p className="mb-3 w-fit rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white backdrop-blur-md sm:text-xs">
                {b.eyebrow}
              </p>
              <h2 className="max-w-[17ch] text-[30px] font-black leading-[1.02] tracking-tight text-white xs:text-[34px] md:text-4xl lg:text-6xl lg:leading-[1.02]">
                {b.title}
              </h2>
              <p className="mt-3 max-w-[31ch] text-sm leading-relaxed text-white/85 sm:text-base lg:text-lg">{b.subtitle}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-bold text-white/90 sm:mt-5 sm:text-xs">
                <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-sm">3-piece styles</span>
                <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-sm">Free delivery</span>
              </div>
              <Link
                to={b.to}
                tabIndex={i === index ? 0 : -1}
                className="btn mt-5 w-fit bg-white px-7 text-primary shadow-card hover:bg-primary-soft md:mt-6 lg:min-h-[52px] lg:px-9 lg:text-base"
              >
                {b.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 md:bottom-5">
        {heroBanners.map((b, i) => (
          <button
            key={b.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            className="flex h-6 items-center px-0.5"
          >
            <span className={`block h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`} />
          </button>
        ))}
      </div>}

      {count > 1 && [
        { dir: -1, Icon: ChevronLeft, label: 'Previous slide', pos: 'left-3' },
        { dir: 1, Icon: ChevronRight, label: 'Next slide', pos: 'right-3' },
      ].map(({ dir, Icon, label, pos }) => (
        <button
          key={label}
          type="button"
          onClick={() => go(index + dir)}
          aria-label={label}
          className={`absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-card transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 md:flex ${pos}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </button>
      ))}
    </section>
  );
}
