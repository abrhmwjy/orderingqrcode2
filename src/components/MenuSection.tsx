import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  LayoutGrid,
  List,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { categories, formatIDR, menuItems, type Category } from '../lib/data';
import { useCart } from '../lib/cart';

type ViewMode = 'grid' | 'list';

export default function MenuSection() {
  const [cat, setCat] = useState<Category>('all');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('grid');
  const { addItem, count, openCart } = useCart();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems.filter((m) => {
      const catOk = cat === 'all' || m.category === cat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [cat, query]);

  const popular = useMemo(
    () => menuItems.filter((m) => m.popular).slice(0, 6),
    []
  );

  return (
    <section id="menu" className="relative bg-sand/40 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">
              Our Menu
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">
              Order in a few taps
            </h2>
            <p className="mt-3 text-navy-700/75">
              {menuItems.length} pilihan — coffee, mains, pastry & dessert.
              Cari atau filter, lalu tambah ke keranjang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[min(100%,18rem)] flex-1 sm:flex-none sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari menu, mis. latte, pasta…"
                className="w-full rounded-full border border-navy-100 bg-white py-2.5 pl-10 pr-10 text-sm outline-none ring-navy-900/10 placeholder:text-navy-400 focus:ring-2"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-navy-400 hover:bg-navy-50"
                  aria-label="Hapus pencarian"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-full bg-white p-1 shadow-sm ring-1 ring-navy-950/5">
              <button
                type="button"
                onClick={() => setView('grid')}
                className={`rounded-full p-2 transition ${
                  view === 'grid'
                    ? 'bg-navy-900 text-white'
                    : 'text-navy-500 hover:text-navy-800'
                }`}
                aria-label="Tampilan grid"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className={`rounded-full p-2 transition ${
                  view === 'list'
                    ? 'bg-navy-900 text-white'
                    : 'text-navy-500 hover:text-navy-800'
                }`}
                aria-label="Tampilan list"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Sticky category + tools bar */}
        <div className="sticky top-16 z-20 -mx-4 mt-8 border-y border-navy-100/60 bg-sand/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-2xl lg:border lg:px-4">
          <div
            role="tablist"
            aria-label="Filter menu"
            className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide"
          >
            {categories.map((c) => {
              const active = cat === c.id;
              const n =
                c.id === 'all'
                  ? menuItems.length
                  : menuItems.filter((m) => m.category === c.id).length;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCat(c.id)}
                  className={`relative z-0 shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    active ? 'text-white' : 'text-navy-600 hover:text-navy-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="menu-cat-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-navy-900 shadow-sm"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 34,
                        mass: 0.7,
                      }}
                    />
                  )}
                  <span className="relative z-10">
                    {c.label}
                    <span
                      className={`ml-1.5 text-[11px] ${
                        active ? 'text-white/70' : 'text-navy-400'
                      }`}
                    >
                      {n}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Popular row when browsing all without search */}
        {cat === 'all' && !query && (
          <div className="mt-8">
            <p className="mb-3 text-sm font-semibold text-navy-800">
              Populer hari ini
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {popular.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addItem(item)}
                  className="group flex w-[200px] shrink-0 flex-col overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-navy-950/5 transition hover:shadow-md sm:w-[220px]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={item.image}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    {item.badge && (
                      <span className="absolute left-2 top-2 rounded-md bg-navy-900/90 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-950">
                        {item.name}
                      </p>
                      <p className="text-xs font-medium text-navy-600">
                        {formatIDR(item.price)}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white">
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-navy-500" aria-live="polite">
            Menampilkan{' '}
            <strong className="font-semibold text-navy-800">
              {filtered.length}
            </strong>{' '}
            menu
            {cat !== 'all'
              ? ` · ${categories.find((c) => c.id === cat)?.label}`
              : ''}
            {query ? ` · “${query}”` : ''}
          </p>
          {count > 0 && (
            <button
              type="button"
              onClick={openCart}
              className="text-sm font-semibold text-accent hover:underline"
            >
              Lihat keranjang ({count})
            </button>
          )}
        </div>

        {/* Results */}
        <div key={`${cat}-${view}-${query}`} className="menu-grid-enter mt-5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white/80 py-16 text-center ring-1 ring-navy-100">
              <p className="font-medium text-navy-800">
                Tidak ada menu yang cocok
              </p>
              <button
                type="button"
                onClick={() => {
                  setCat('all');
                  setQuery('');
                }}
                className="mt-3 text-sm font-semibold text-accent hover:underline"
              >
                Reset filter
              </button>
            </div>
          ) : view === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-navy-950/5 transition-shadow duration-300 hover:shadow-lg hover:shadow-navy-950/6"
                >
                  <div className="relative aspect-[16/11] overflow-hidden bg-navy-50 sm:aspect-[4/3]">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    {item.badge && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-navy-900/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                        <Sparkles className="h-3 w-3 text-amber-300" />
                        {item.badge}
                      </span>
                    )}
                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-navy-700 shadow-sm backdrop-blur-sm">
                      <Clock className="h-3 w-3" />
                      {item.prepMinutes} min
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold leading-snug text-navy-950 sm:text-[17px]">
                        {item.name}
                      </h3>
                      <p className="shrink-0 text-sm font-bold tabular-nums text-navy-900 sm:text-base">
                        {formatIDR(item.price)}
                      </p>
                    </div>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-navy-600">
                      {item.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-navy-800 active:bg-navy-950"
                    >
                      <Plus className="h-4 w-4" />
                      Add to order
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            /* List view — generous rows for many items */
            <ul className="space-y-3">
              {filtered.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-navy-950/5 sm:flex-row sm:items-center sm:gap-5 sm:p-4"
                >
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    className="h-36 w-full rounded-xl object-cover sm:h-28 sm:w-36 sm:shrink-0 lg:h-32 lg:w-44"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-navy-950 sm:text-lg">
                        {item.name}
                      </h3>
                      {item.badge && (
                        <span className="rounded-md bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          {item.badge}
                        </span>
                      )}
                      <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium capitalize text-navy-600">
                        {item.category}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-navy-600 sm:line-clamp-2">
                      {item.description}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-xs text-navy-500">
                      <Clock className="h-3.5 w-3.5" />
                      Siap ±{item.prepMinutes} menit
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
                    <p className="text-base font-bold tabular-nums text-navy-950 sm:text-lg">
                      {formatIDR(item.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
                    >
                      <Plus className="h-4 w-4" />
                      Tambah
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
