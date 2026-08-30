import { motion } from 'framer-motion';
import {
  ArrowRight,
  PackageSearch,
  Sparkles,
  Star,
  UtensilsCrossed,
  QrCode,
} from 'lucide-react';
import { useCart } from '../lib/cart';
import { menuItems } from '../lib/data';

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
};

export default function Hero() {
  const { addItem, setTrackOpen, setQrOpen, tableCode } = useCart();
  const featured = menuItems.find((m) => m.id === 'butterscotch')!;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] overflow-hidden bg-cream pt-16"
    >
      <div className="absolute inset-0 dot-grid opacity-70" />
      <div className="absolute inset-0 hero-fade" />
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-accent-soft/50 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/3 h-64 w-64 rounded-full bg-navy-100/60 blur-3xl" />

      <div className="absolute inset-y-0 right-0 w-full md:w-[58%] lg:w-[55%]">
        <motion.img
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease }}
          src="/images/hero-food.jpg"
          alt="Signature omurice at T.One Coffee"
          className="h-full w-full object-cover object-[center_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cream via-cream/45 to-transparent md:via-cream/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream/70 via-transparent to-cream/20 md:from-transparent md:to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 xl:col-span-5">
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.5, ease }}
              className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white/90 px-3.5 py-1.5 text-sm font-medium text-navy-800 shadow-sm backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Freshly Brewed Every Morning
            </motion.div>

            <motion.h1
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.06, ease }}
              className="font-display mt-6 text-[2.75rem] font-semibold leading-[1.05] tracking-tight text-navy-950 sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem]"
            >
              Brewed with{' '}
              <span className="relative inline-block">
                Care
                <svg
                  className="absolute -bottom-1 left-0 w-full text-accent/40"
                  viewBox="0 0 120 8"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M2 6c30-4 60-4 116-2"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              ,
              <br />
              <span className="text-navy-600">Served Warm.</span>
            </motion.h1>

            <motion.p
              {...fadeUp}
              transition={{ duration: 0.5, delay: 0.12, ease }}
              className="mt-5 max-w-md text-base leading-relaxed text-navy-700/80 sm:text-lg"
            >
              Specialty coffee & comfort food. Scan QR meja, pesan, lalu bayar
              aman via Midtrans (GoPay, QRIS, VA, kartu) — tanpa antre di kasir.
            </motion.p>

            <motion.div
              {...fadeUp}
              transition={{ duration: 0.5, delay: 0.18, ease }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#menu"
                className="group inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-navy-900/20 transition-colors duration-200 hover:bg-navy-800"
              >
                <UtensilsCrossed className="h-4 w-4 opacity-80" />
                Lihat Menu
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
              <button
                type="button"
                onClick={() => setTrackOpen(true)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-navy-800 transition-colors duration-200 hover:bg-white/80"
              >
                <PackageSearch className="h-4 w-4 text-navy-600" />
                Lacak Pesanan
              </button>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ duration: 0.45, delay: 0.24, ease }}
              className="mt-4 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-navy-200/80 bg-white/80 px-4 py-2.5 text-sm font-medium text-navy-800 shadow-sm backdrop-blur transition-colors duration-200 hover:border-navy-300 hover:bg-white"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-white">
                  <QrCode className="h-3.5 w-3.5" />
                </span>
                {tableCode
                  ? `Ordering for Table ${tableCode}`
                  : 'Scan table QR to start'}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mt-10 flex flex-wrap items-center gap-3 text-sm text-navy-600"
            >
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < 4
                        ? 'fill-navy-700 text-navy-700'
                        : 'fill-navy-700/40 text-navy-700/40'
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-semibold text-navy-900">4.7</span>
              </div>
              <span className="hidden h-1 w-1 rounded-full bg-navy-300 sm:block" />
              <span>
                <strong className="font-semibold text-navy-900">5,000+</strong>{' '}
                happy regulars
              </span>
            </motion.div>
          </div>

          <div className="relative hidden min-h-[28rem] lg:col-span-6 lg:block xl:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease }}
              className="absolute bottom-8 right-4 xl:bottom-16 xl:right-12"
            >
              {/* Static card — no endless float */}
              <div className="w-[240px] overflow-hidden rounded-2xl border border-white/90 bg-white p-2.5 shadow-xl shadow-navy-950/12 ring-1 ring-navy-950/5">
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={featured.image}
                    alt={featured.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-navy-900/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                    Best Seller
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-950">
                      {featured.name}
                    </p>
                    <p className="text-xs text-navy-600">Guest favorite</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addItem(featured)}
                    className="shrink-0 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-navy-800"
                  >
                    Order
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.45, ease }}
          className="mt-8 lg:hidden"
        >
          <div className="mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-2 shadow-lg backdrop-blur">
            <img
              src={featured.image}
              alt={featured.name}
              className="h-20 w-20 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-accent">
                Best Seller
              </span>
              <p className="truncate text-sm font-semibold">{featured.name}</p>
              <p className="text-xs text-navy-600">Guest favorite</p>
            </div>
            <button
              type="button"
              onClick={() => addItem(featured)}
              className="mr-1 rounded-full bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Order
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
