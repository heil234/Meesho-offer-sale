import { useEffect, useState } from 'react';

/** Try a matching WebP first, then fall back to the product's original image. */
export default function ProductImage({ src, ...props }) {
  const webpSrc = src?.replace(/\.svg(?=$|\?)/i, '.webp');
  const [useFallback, setUseFallback] = useState(false);
  useEffect(() => setUseFallback(false), [src]);

  return (
    <img
      {...props}
      src={useFallback ? src : webpSrc || src}
      onError={() => {
        if (!useFallback && webpSrc !== src) setUseFallback(true);
      }}
    />
  );
}
