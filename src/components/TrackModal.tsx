import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PackageSearch, X, Search } from 'lucide-react';
import { formatIDR, sampleOrders } from '../lib/data';
import { useCart } from '../lib/cart';
import { paymentMethodMeta } from '../lib/types';

export default function TrackModal() {
  const { trackOpen, setTrackOpen, orders, lastOrder } = useCart();
  const [query, setQuery] = useState('');

  const result = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const live = orders.find(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.midtransOrderId.toLowerCase().includes(q) ||
        (o.tableCode && o.tableCode.toLowerCase().includes(q)) ||
        o.customer.name.toLowerCase().includes(q)
    );
    if (live) {
      return {
        kind: 'live' as const,
        id: live.id,
        midtrans: live.midtransOrderId,
        table: live.tableCode,
        items: live.lines
          .map((l) => `${l.item.name} ×${l.qty}`)
          .join(', '),
        status: live.kitchenStatus,
        payment: live.paymentStatus,
        method: paymentMethodMeta[live.paymentMethod].label,
        eta: `~${live.etaMinutes} mnt`,
        total: live.total,
        name: live.customer.name,
      };
    }

    const demo = sampleOrders.find(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        (o.table && o.table.toLowerCase().includes(q))
    );
    if (!demo) return null;
    return {
      kind: 'demo' as const,
      id: demo.id,
      midtrans: null as string | null,
      table: demo.table,
      items: demo.items,
      status: demo.status,
      payment: 'settlement',
      method: '—',
      eta: demo.eta,
      total: demo.total,
      name: null as string | null,
    };
  }, [query, orders]);

  const close = () => {
    setTrackOpen(false);
    setQuery('');
  };

  const stepActive = (status: string, i: number) => {
    if (status === 'queued') return i <= 0;
    if (status === 'preparing') return i <= 1;
    if (status === 'ready') return i <= 2;
    return i <= 3;
  };

  return (
    <AnimatePresence>
      {trackOpen && (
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
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed left-1/2 top-1/2 z-[110] max-h-[90vh] w-[min(100%-1.5rem,26rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-cream p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <PackageSearch className="h-4 w-4" />
                </span>
                <h2 className="font-display text-lg font-semibold">
                  Lacak pesanan
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                className="rounded-full p-2 hover:bg-navy-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {lastOrder && !query && (
              <button
                type="button"
                onClick={() => setQuery(lastOrder.id)}
                className="mb-4 w-full rounded-2xl border border-navy-100 bg-white p-3 text-left transition hover:border-navy-300"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                  Pesanan terakhir
                </p>
                <p className="mt-1 font-semibold text-navy-950">
                  {lastOrder.id} · {lastOrder.customer.name}
                </p>
                <p className="text-xs text-navy-600 capitalize">
                  {lastOrder.kitchenStatus} ·{' '}
                  {paymentMethodMeta[lastOrder.paymentMethod].label}
                </p>
              </button>
            )}

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Order ID, meja, atau nama…"
                className="w-full rounded-xl border border-navy-200 bg-white py-3 pl-10 pr-4 text-sm outline-none ring-navy-900/20 focus:ring-2"
                autoFocus
              />
            </div>

            <p className="mt-3 text-xs text-navy-500">
              Demo: TO-2841, TO-2836 · atau ID pesanan Anda setelah bayar
            </p>

            {query.trim() && (
              <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-navy-100">
                {result ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-navy-950">{result.id}</p>
                      <span className="rounded-full bg-navy-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-navy-800">
                        {result.status}
                      </span>
                    </div>
                    {result.midtrans && (
                      <p className="mt-1 text-[11px] text-navy-500">
                        Midtrans {result.midtrans}
                      </p>
                    )}
                    {result.table && (
                      <p className="mt-1 text-sm text-navy-600">
                        Meja {result.table}
                      </p>
                    )}
                    {result.name && (
                      <p className="text-sm text-navy-600">{result.name}</p>
                    )}
                    <p className="mt-3 text-sm text-navy-700">{result.items}</p>
                    <div className="mt-4 flex justify-between border-t border-navy-50 pt-3 text-sm">
                      <span className="text-navy-600">
                        {result.method} · ETA {result.eta}
                      </span>
                      <span className="font-bold">{formatIDR(result.total)}</span>
                    </div>
                    <div className="mt-4 flex gap-1">
                      {['Diterima', 'Dimasak', 'Siap', 'Selesai'].map(
                        (step, i) => {
                          const active = stepActive(result.status, i);
                          return (
                            <div key={step} className="flex-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  active ? 'bg-navy-900' : 'bg-navy-100'
                                }`}
                              />
                              <p className="mt-1.5 text-center text-[10px] text-navy-500">
                                {step}
                              </p>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </>
                ) : (
                  <p className="py-4 text-center text-sm text-navy-600">
                    Tidak ada pesanan untuk &ldquo;{query}&rdquo;
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
