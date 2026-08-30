import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, ShoppingBag, X, QrCode } from 'lucide-react';
import { formatIDR } from '../lib/data';
import { useCart } from '../lib/cart';

const links = [
  { href: '#home', label: 'Home' },
  { href: '#menu', label: 'Menu' },
  { href: '#how', label: 'Cara pesan' },
  { href: '#about', label: 'About' },
  { href: '#orders', label: 'Orders' },
];

export default function Navbar() {
  const { total, count, openCart, setQrOpen, tableCode } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('Home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = links.map((l) => document.querySelector(l.href));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            const match = links.find((l) => l.href === `#${id}`);
            if (match) setActive(match.label);
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => s && observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-navy-900/95 shadow-lg shadow-navy-950/20 backdrop-blur-xl'
            : 'bg-navy-900'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#home" className="group flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-navy-900 font-display text-lg font-bold shadow-sm transition group-hover:scale-105">
              T1
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              T.One <span className="font-normal text-white/70">Coffee</span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 rounded-full bg-white/10 p-1 md:flex">
            {links.map((link) => {
              const isActive = active === link.label;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActive(link.label)}
                  className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    isActive ? 'text-navy-900' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-white shadow-sm"
                      transition={{ type: 'spring', stiffness: 360, damping: 36, mass: 0.6 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 sm:inline-flex"
            >
              <QrCode className="h-3.5 w-3.5" />
              {tableCode ? `Table ${tableCode}` : 'Scan QR'}
            </button>

            <button
              type="button"
              onClick={openCart}
              className="group relative flex items-center gap-2 rounded-full bg-white pl-3.5 pr-2.5 py-1.5 text-sm font-semibold text-navy-900 shadow-md transition-shadow duration-200 hover:shadow-lg"
            >
              <span className="hidden sm:inline">{formatIDR(total)}</span>
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-white">
                <ShoppingBag className="h-4 w-4" />
                {count > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {count}
                  </span>
                )}
              </span>
            </button>

            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-navy-950/50 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-[70] w-[min(100%,20rem)] bg-navy-900 p-6 shadow-2xl md:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="font-display text-lg text-white">Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-white/10 p-2 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActive(link.label);
                      setMobileOpen(false);
                    }}
                    className={`rounded-xl px-4 py-3 text-base font-medium transition ${
                      active === link.label
                        ? 'bg-white text-navy-900'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setQrOpen(true);
                  }}
                  className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white"
                >
                  <QrCode className="h-4 w-4" />
                  {tableCode ? `Table ${tableCode}` : 'Scan Table QR'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
