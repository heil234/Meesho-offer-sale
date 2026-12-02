import { useRef, useState } from 'react';
import ProductImage from '@/components/ProductImage/ProductImage';
import WishlistButton from '@/components/WishlistButton/WishlistButton';

/**
 * Desktop: vertical thumbnails + large image. Mobile: swipeable scroll-snap
 * carousel with dot indicators.
 */
export default function ProductGallery({ images, title, product }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  };

  const scrollTo = (i) => {
    setActive(i);
    trackRef.current?.scrollTo({ left: i * trackRef.current.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="md:flex md:gap-3">
      <ul className="hidden w-[72px] shrink-0 flex-col gap-2 md:flex" aria-label="Product image thumbnails">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => scrollTo(i)}
              onMouseEnter={() => scrollTo(i)}
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-current={i === active}
              className={`block overflow-hidden rounded-lg border-2 transition ${i === active ? 'border-primary' : 'border-line hover:border-ink-subtle'}`}
            >
              <ProductImage src={src} alt="" width="72" height="72" className="aspect-square w-full bg-white object-contain" />
            </button>
          </li>
        ))}
      </ul>

      <div className="relative min-w-0 flex-1">
        {product && (
          <WishlistButton
            product={product}
            className="absolute right-3 top-3 z-10 h-12 w-12"
          />
        )}
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden md:rounded-card md:border md:border-line"
          aria-live="polite"
        >
          {images.map((src, i) => (
            <ProductImage
              key={src}
              src={src}
              alt={`${title} — view ${i + 1}`}
              width="400"
              height="400"
              loading={i === 0 ? 'eager' : 'lazy'}
              className="aspect-square w-full shrink-0 snap-center bg-white object-contain"
            />
          ))}
        </div>
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 md:hidden">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => scrollTo(i)}
              aria-label={`Show image ${i + 1}`}
              className={`h-2 rounded-full transition-all ${i === active ? 'w-5 bg-primary' : 'w-2 bg-ink/25'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
