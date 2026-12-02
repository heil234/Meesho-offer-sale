import { useEffect, useRef } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';

const CARD_HEIGHT = 52;

function paintCover(canvas) {
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const gradient = context.createLinearGradient(0, 0, bounds.width, bounds.height);
  gradient.addColorStop(0, '#d9d2dc');
  gradient.addColorStop(0.5, '#f3eff5');
  gradient.addColorStop(1, '#c9c0cf');
  context.globalCompositeOperation = 'source-over';
  context.fillStyle = gradient;
  context.fillRect(0, 0, bounds.width, bounds.height);
  context.fillStyle = '#51465a';
  context.font = '600 13px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('Scratch here with your finger', bounds.width / 2, bounds.height / 2);
}

export default function ScratchCoupon({ code }) {
  const canvasRef = useRef(null);
  const isRevealed = usePreferencesStore((state) => state.revealedCouponCodes.includes(code));
  const revealCouponCode = usePreferencesStore((state) => state.revealCouponCode);
  const pointerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return undefined;
    paintCover(canvas);
    const observer = new ResizeObserver(() => paintCover(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [code, isRevealed]);

  const scratch = (event) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const context = canvas.getContext('2d');
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    context.globalCompositeOperation = 'destination-out';
    context.lineWidth = 32;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    if (pointerRef.current) {
      context.beginPath();
      context.moveTo(pointerRef.current.x, pointerRef.current.y);
      context.lineTo(x, y);
      context.stroke();
    } else {
      context.beginPath();
      context.arc(x, y, 16, 0, Math.PI * 2);
      context.fill();
    }
    pointerRef.current = { x, y };

    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    let sampled = 0;
    for (let i = 3; i < pixels.length; i += 64) {
      sampled += 1;
      if (pixels[i] < 32) transparent += 1;
    }
    if (sampled && transparent / sampled > 0.38) revealCouponCode(code);
  };

  if (isRevealed) {
    return (
      <div className="flex h-[52px] items-center justify-center rounded-lg border border-dashed border-primary/40 bg-white px-3 font-mono text-lg font-extrabold tracking-wider text-primary select-all">
        {code}
      </div>
    );
  }

  return (
    <div className="relative mt-1 overflow-hidden rounded-lg border border-primary/20 bg-white" style={{ height: CARD_HEIGHT }}>
      <div className="flex h-full items-center justify-center font-mono text-lg font-extrabold tracking-wider text-primary" aria-hidden="true">
        {code}
      </div>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        aria-label="Scratch with your finger to reveal your coupon code"
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          pointerRef.current = null;
          scratch(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons) scratch(event);
        }}
        onPointerUp={() => { pointerRef.current = null; }}
        onPointerCancel={() => { pointerRef.current = null; }}
      />
    </div>
  );
}
