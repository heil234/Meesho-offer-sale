import { Link } from 'react-router-dom';
import { categories } from '@/data/categories';

/** Circular category tiles; horizontally scrollable on small screens, wraps into a row on desktop. */
export default function CategoryStrip() {
  return (
    <section aria-labelledby="cat-strip-title">
      <h2 id="cat-strip-title" className="sr-only">
        Shop by category
      </h2>
      <ul className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-11 lg:gap-2 lg:overflow-visible lg:px-0">
        {categories.map((cat) => (
          <li key={cat.id} className="w-[72px] shrink-0 snap-start sm:w-20 lg:w-auto">
            <Link to={`/category/${cat.id}`} className="group flex flex-col items-center gap-1.5 rounded-lg text-center">
              <span className="block aspect-square w-full overflow-hidden rounded-full border border-line bg-surface-muted transition group-hover:border-primary group-hover:shadow-card">
                <img
                  src={cat.image}
                  alt=""
                  width="120"
                  height="120"
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </span>
              <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-ink group-hover:text-primary sm:text-xs">
                {cat.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
