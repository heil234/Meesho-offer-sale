import { NavLink, Link } from 'react-router-dom';
import { categories } from '@/data/categories';

/**
 * Desktop category bar. On large screens hovering (or keyboard-focusing) a
 * category reveals a full-width mega menu; on tablets the bar scrolls.
 */
export default function CategoryNav() {
  return (
    <nav aria-label="Shop by category" className="relative hidden border-t border-line bg-white md:block">
      <ul className="container-app scrollbar-none flex items-stretch justify-between gap-1 overflow-x-auto">
        {categories.map((cat) => (
          <li key={cat.id} className="group shrink-0">
            <NavLink
              to={`/category/${cat.id}`}
              className={({ isActive }) =>
                `relative flex h-12 items-center whitespace-nowrap px-2.5 text-sm font-semibold transition xl:px-3 xl:text-[15px]
                after:absolute after:inset-x-1 after:bottom-0 after:h-[3px] after:rounded-t after:bg-primary after:transition after:content-['']
                ${isActive ? 'text-primary after:opacity-100' : 'text-ink after:opacity-0 hover:text-primary group-hover:after:opacity-100'}`
              }
            >
              {cat.name}
            </NavLink>

            <div className="invisible absolute inset-x-0 top-full z-40 hidden border-t border-line bg-white opacity-0 shadow-lift transition duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 lg:block">
              <div className="container-app flex gap-10 py-6">
                {cat.groups.map((g) => (
                  <div key={g.title} className="min-w-[170px]">
                    <p className="mb-3 text-sm font-extrabold text-primary">{g.title}</p>
                    <ul className="space-y-2.5">
                      {g.links.map((l) => (
                        <li key={l}>
                          <Link to={`/search?q=${encodeURIComponent(l)}`} className="rounded text-sm text-ink-muted hover:text-primary">
                            {l}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Link
                  to={`/category/${cat.id}`}
                  className="ml-auto flex w-56 shrink-0 items-center gap-3 self-start rounded-xl bg-primary-soft p-3 transition hover:shadow-card"
                >
                  <img src={cat.image} alt="" width="64" height="64" className="h-16 w-16 rounded-lg" loading="lazy" />
                  <span>
                    <span className="block text-sm font-extrabold text-ink">All {cat.name}</span>
                    <span className="text-xs font-bold text-primary">Shop now →</span>
                  </span>
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}
