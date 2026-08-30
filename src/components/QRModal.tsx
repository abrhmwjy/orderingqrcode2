import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, QrCode, ScanLine, X } from 'lucide-react';
import { useCart } from '../lib/cart';

const DEMO_TABLES = ['A3', 'A7', 'B2', 'C1', 'D5'];

export default function QRModal() {
  const { qrOpen, setQrOpen, setTableCode, tableCode, openCart, count, showToast } =
    useCart();
  const [scanning, setScanning] = useState(false);
  const [manual, setManual] = useState('');
  const [done, setDone] = useState(false);

  const linkTable = (code: string) => {
    const c = code.toUpperCase();
    setTableCode(c);
    setDone(true);
    showToast(`Meja ${c} tertaut`);
    setTimeout(() => {
      setDone(false);
      setScanning(false);
      setQrOpen(false);
      setManual('');
      if (count > 0) openCart();
    }, 1100);
  };

  const simulateScan = () => {
    setScanning(true);
    const pick = DEMO_TABLES[Math.floor(Math.random() * DEMO_TABLES.length)];
    setTimeout(() => linkTable(pick), 1600);
  };

  const close = () => {
    setQrOpen(false);
    setScanning(false);
    setDone(false);
    setManual('');
  };

  return (
    <AnimatePresence>
      {qrOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-navy-950/55 backdrop-blur-sm"
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-modal
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="fixed left-1/2 top-1/2 z-[110] w-[min(100%-1.5rem,26rem)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl bg-cream shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-navy-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <QrCode className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold">
                    Table QR
                  </h2>
                  <p className="text-xs text-navy-600">
                    {tableCode
                      ? `Currently linked: ${tableCode}`
                      : 'Scan or enter your table code'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                className="rounded-full p-2 hover:bg-navy-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {done ? (
                <div className="flex flex-col items-center py-10 text-center">
                  <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <Check className="h-7 w-7" />
                  </span>
                  <p className="font-display text-xl font-semibold text-navy-950">
                    Table linked!
                  </p>
                  <p className="mt-1 text-sm text-navy-600">
                    You&apos;re all set to order.
                  </p>
                </div>
              ) : (
                <>
                  <div className="relative mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-2xl bg-navy-950 shadow-inner">
                    <div className="absolute inset-4 rounded-xl border-2 border-dashed border-white/25" />
                    <div className="absolute left-6 top-6 h-6 w-6 border-l-2 border-t-2 border-white/80" />
                    <div className="absolute right-6 top-6 h-6 w-6 border-r-2 border-t-2 border-white/80" />
                    <div className="absolute bottom-6 left-6 h-6 w-6 border-b-2 border-l-2 border-white/80" />
                    <div className="absolute bottom-6 right-6 h-6 w-6 border-b-2 border-r-2 border-white/80" />

                    {/* Decorative QR pattern */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-30">
                      <svg viewBox="0 0 100 100" className="h-28 w-28 text-white">
                        <rect x="10" y="10" width="28" height="28" fill="currentColor" rx="2" />
                        <rect x="16" y="16" width="16" height="16" fill="#0f1229" rx="1" />
                        <rect x="62" y="10" width="28" height="28" fill="currentColor" rx="2" />
                        <rect x="68" y="16" width="16" height="16" fill="#0f1229" rx="1" />
                        <rect x="10" y="62" width="28" height="28" fill="currentColor" rx="2" />
                        <rect x="16" y="68" width="16" height="16" fill="#0f1229" rx="1" />
                        <rect x="48" y="48" width="8" height="8" fill="currentColor" />
                        <rect x="60" y="48" width="8" height="8" fill="currentColor" />
                        <rect x="72" y="60" width="8" height="8" fill="currentColor" />
                        <rect x="48" y="72" width="8" height="8" fill="currentColor" />
                        <rect x="84" y="72" width="8" height="8" fill="currentColor" />
                        <rect x="72" y="84" width="8" height="8" fill="currentColor" />
                      </svg>
                    </div>

                    {scanning && (
                      <motion.div
                        initial={{ top: '12%' }}
                        animate={{ top: ['12%', '78%', '12%'] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute left-6 right-6 h-0.5 bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]"
                      />
                    )}

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-4 text-center">
                      <p className="text-xs font-medium text-white/80">
                        {scanning
                          ? 'Reading table code…'
                          : 'Point at the QR on your table'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={scanning}
                    onClick={simulateScan}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-70"
                  >
                    <ScanLine className="h-4 w-4" />
                    {scanning ? 'Scanning…' : 'Simulate camera scan'}
                  </button>

                  <div className="relative my-5 text-center text-xs font-medium uppercase tracking-wider text-navy-400">
                    <span className="relative z-10 bg-cream px-3">or enter code</span>
                    <span className="absolute inset-x-0 top-1/2 h-px bg-navy-100" />
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (manual.trim()) linkTable(manual.trim());
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={manual}
                      onChange={(e) => setManual(e.target.value)}
                      placeholder="e.g. A7"
                      className="flex-1 rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm outline-none ring-navy-900/20 placeholder:text-navy-400 focus:ring-2"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                    >
                      Link
                    </button>
                  </form>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {DEMO_TABLES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => linkTable(t)}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                          tableCode === t
                            ? 'bg-navy-900 text-white'
                            : 'bg-navy-100 text-navy-700 hover:bg-navy-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
