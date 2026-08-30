import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChefHat,
  Clock,
  PackageCheck,
  Receipt,
  X,
} from 'lucide-react';
import { formatIDR } from '../lib/data';
import { useCart } from '../lib/cart';
import { paymentMethodMeta } from '../lib/types';
import FlowSteps from './FlowSteps';

const kitchenSteps = [
  { id: 'queued', label: 'Diterima', icon: Receipt },
  { id: 'preparing', label: 'Dimasak', icon: ChefHat },
  { id: 'ready', label: 'Siap', icon: PackageCheck },
  { id: 'served', label: 'Selesai', icon: Check },
] as const;

export default function OrderSuccess() {
  const { flow, closeFlow, lastOrder, setTrackOpen, orders } = useCart();
  const live = orders.find((o) => o.id === lastOrder?.id) ?? lastOrder;
  const open = flow === 'success' && !!live;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [open]);

  if (!live) return null;

  const statusIndex = Math.max(
    0,
    kitchenSteps.findIndex((s) => s.id === live.kitchenStatus)
  );
  const paidAt = new Date(live.paidAt || live.createdAt).getTime();
  const elapsed = Math.max(0, Math.floor((now - paidAt) / 1000));
  const remain = Math.max(0, live.etaMinutes * 60 - elapsed);
  const mm = String(Math.floor(remain / 60)).padStart(2, '0');
  const ss = String(remain % 60).padStart(2, '0');

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-navy-950/50 backdrop-blur-sm"
            onClick={closeFlow}
          />
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-0 z-[90] mx-auto flex w-full max-w-[720px] flex-col bg-cream shadow-2xl sm:inset-y-4 sm:rounded-3xl sm:ring-1 sm:ring-navy-950/10 md:max-w-[840px]"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 px-5 pb-8 pt-4 text-white">
              <button
                type="button"
                onClick={closeFlow}
                className="absolute right-4 top-4 rounded-full bg-white/10 p-2 hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-5 pr-10">
                <FlowSteps current={4} variant="dark" />
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-mint shadow-lg shadow-mint/30"
              >
                <Check className="h-8 w-8" strokeWidth={3} />
              </motion.div>

              <div className="text-center">
                <p className="text-sm font-medium text-emerald-300">
                  Pembayaran settlement
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold">
                  Pesanan diterima!
                </h2>
                <p className="mt-2 text-sm text-white/70">
                  {live.id} · Midtrans {live.midtransOrderId}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="-mt-10 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-navy-950/5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-navy-500">Estimasi siap</p>
                    <p className="font-display text-2xl font-semibold text-navy-950">
                      {mm}:{ss}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Clock className="h-6 w-6" />
                  </div>
                </div>

                <div className="mt-5 flex justify-between gap-1">
                  {kitchenSteps.map((s, i) => {
                    const Icon = s.icon;
                    const done = i <= statusIndex;
                    const active = i === statusIndex;
                    return (
                      <div key={s.id} className="flex flex-1 flex-col items-center">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full ${
                            done
                              ? active
                                ? 'bg-navy-900 text-white ring-4 ring-navy-900/15'
                                : 'bg-mint text-white'
                              : 'bg-navy-100 text-navy-400'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <p
                          className={`mt-1.5 text-[10px] font-medium ${
                            done ? 'text-navy-900' : 'text-navy-400'
                          }`}
                        >
                          {s.label}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 text-center text-[11px] text-navy-500">
                  Status diperbarui otomatis dari dapur & bar
                </p>
              </div>

              <div className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-navy-950/5">
                <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
                  Detail pembayaran
                </p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-navy-600">Metode</dt>
                    <dd className="font-medium">
                      {paymentMethodMeta[live.paymentMethod].label}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-navy-600">Status Midtrans</dt>
                    <dd className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold uppercase text-emerald-800">
                      {live.paymentStatus}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-navy-600">Tipe</dt>
                    <dd className="font-medium capitalize">
                      {live.orderType === 'dine-in'
                        ? `Dine-in${live.tableCode ? ` · Meja ${live.tableCode}` : ''}`
                        : 'Takeaway'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-navy-600">Atas nama</dt>
                    <dd className="font-medium">{live.customer.name}</dd>
                  </div>
                  <div className="flex justify-between border-t border-navy-50 pt-2">
                    <dt className="font-semibold text-navy-900">Total dibayar</dt>
                    <dd className="font-bold text-navy-950">
                      {formatIDR(live.total)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-navy-950/5">
                <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
                  Item · stasiun
                </p>
                <ul className="mt-3 space-y-2.5">
                  {live.lines.map((l) => (
                    <li key={l.item.id} className="flex items-center gap-3 text-sm">
                      <img
                        src={l.item.image}
                        alt=""
                        className="h-11 w-11 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-navy-900">
                          {l.qty}× {l.item.name}
                        </p>
                        <p className="text-[11px] text-navy-500">
                          {(l.station || 'kitchen').toUpperCase()} · {l.ticketStatus}
                          {l.note ? ` · ${l.note}` : ''}
                        </p>
                      </div>
                      <span className="font-semibold">
                        {formatIDR(l.item.price * l.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              </div>

            <div className="space-y-2 border-t border-navy-100 bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  closeFlow();
                  setTrackOpen(true);
                }}
                className="w-full rounded-full bg-navy-900 py-3.5 text-sm font-semibold text-white"
              >
                Lacak pesanan
              </button>
              <button
                type="button"
                onClick={closeFlow}
                className="w-full rounded-full py-2.5 text-sm font-semibold text-navy-700 hover:bg-navy-50"
              >
                Kembali ke menu
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
