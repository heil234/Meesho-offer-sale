/** Small numeric badge positioned on the top-right of an icon. */
export default function CountBadge({ count }) {
  if (!count) return null;
  return (
    <span
      key={count}
      className="absolute -right-2 -top-1.5 flex h-[18px] min-w-[18px] animate-pop items-center justify-center rounded-full bg-primary px-1 text-[10px] font-extrabold leading-none text-white ring-2 ring-white"
    >
      {count > 99 ? '99+' : count}
      <span className="sr-only"> items</span>
    </span>
  );
}
