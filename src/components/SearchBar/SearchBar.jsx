import { useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import { searchProducts, shuffleProducts } from '@/utils/catalog';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import SearchSuggestion from './SearchSuggestion';

const POPULAR = ['Kurti', 'Saree', 'Earbuds', 'Jhumka', 'Bedsheet', 'Sneakers'];
const MAX_SUGGESTIONS = 6;

/**
 * Search input with a live, keyboard-navigable suggestion dropdown backed by
 * local product data. `onDone` lets overlays close after navigation.
 */
export default function SearchBar({ autoFocus = false, onDone, initialQuery = '', className = '', inputClassName = '', cancelLabel = '' }) {
  const navigate = useNavigate();
  const listId = useId();
  const inputRef = useRef(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebouncedValue(query, 120);

  const recentSearches = usePreferencesStore((s) => s.recentSearches);
  const addRecentSearch = usePreferencesStore((s) => s.addRecentSearch);
  const clearRecentSearches = usePreferencesStore((s) => s.clearRecentSearches);

  const results = useMemo(() => shuffleProducts(searchProducts(debounced)).slice(0, MAX_SUGGESTIONS), [debounced]);
  const showResults = debounced.trim().length > 0;

  // Flat list of options for keyboard navigation.
  const options = showResults
    ? [...results.map((p) => ({ type: 'product', product: p })), { type: 'all', term: debounced.trim() }]
    : [...recentSearches, ...POPULAR.filter((t) => !recentSearches.includes(t))].map((term) => ({ type: 'term', term }));

  const finish = () => {
    setOpen(false);
    setActive(-1);
    inputRef.current?.blur();
    onDone?.();
  };

  const goToSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    addRecentSearch(clean);
    setQuery(clean);
    navigate(`/search?q=${encodeURIComponent(clean)}`);
    finish();
  };

  const choose = (option) => {
    if (option.type === 'product') {
      addRecentSearch(query);
      navigate(`/product/${option.product.id}`);
      finish();
    } else {
      goToSearch(option.term);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'Enter' && active >= 0 && options[active]) {
      e.preventDefault();
      choose(options[active]);
    }
  };

  const optionId = (i) => `${listId}-opt-${i}`;

  return (
    <div className={`relative w-full ${className}`}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch(query);
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder="Try Saree, Kurti or Search by Product"
          aria-label="Search products"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          className={`h-11 w-full rounded-lg border border-line bg-white pl-11 ${cancelLabel ? 'pr-16' : 'pr-10'} text-sm text-ink placeholder:text-ink-subtle transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden ${inputClassName}`}
        />
        {query && !cancelLabel && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-muted"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {cancelLabel && (
          <button
            type="button"
            onClick={finish}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-bold text-primary hover:bg-primary-soft"
          >
            {cancelLabel}
          </button>
        )}
      </form>

      {open && (
        <div
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-white py-2 shadow-lift animate-fade-in"
          onMouseDown={(e) => e.preventDefault()}
        >
          {showResults ? (
            <ul id={listId} role="listbox" aria-label="Search suggestions">
              {results.length === 0 && (
                <li className="px-4 py-3 text-sm text-ink-muted">
                  No products match “{debounced}”. Try a different keyword.
                </li>
              )}
              {results.map((p, i) => (
                <SearchSuggestion key={p.id} id={optionId(i)} product={p} active={active === i} onSelect={() => choose(options[i])} />
              ))}
              {results.length > 0 && (
                <li
                  id={optionId(results.length)}
                  role="option"
                  aria-selected={active === results.length}
                  onClick={() => goToSearch(debounced)}
                  className={`mx-2 mt-1 cursor-pointer rounded-lg px-3 py-2.5 text-sm font-bold text-primary ${
                    active === results.length ? 'bg-primary-soft' : 'hover:bg-primary-soft'
                  }`}
                >
                  See all results for “{debounced.trim()}”
                </li>
              )}
            </ul>
          ) : (
            <div>
              <div className="flex items-center justify-between px-4 pb-1 pt-1">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-subtle">
                  {recentSearches.length ? 'Recent & popular' : 'Popular searches'}
                </p>
                {recentSearches.length > 0 && (
                  <button type="button" onClick={clearRecentSearches} className="rounded text-xs font-bold text-primary hover:underline">
                    Clear recent
                  </button>
                )}
              </div>
              <ul id={listId} role="listbox" aria-label="Search suggestions">
                {options.map((o, i) => {
                  const Icon = recentSearches.includes(o.term) ? Clock : TrendingUp;
                  return (
                    <li
                      key={o.term}
                      id={optionId(i)}
                      role="option"
                      aria-selected={active === i}
                      onClick={() => choose(o)}
                      className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-ink ${
                        active === i ? 'bg-surface-muted' : 'hover:bg-surface-muted'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                      {o.term}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
