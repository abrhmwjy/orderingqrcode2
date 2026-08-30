import {
  CheckCircle2,
  ChefHat,
  PackageCheck,
  Clock,
  ListOrdered,
  Wallet,
} from 'lucide-react';
import { formatIDR } from '../lib/data';
import { useCart } from '../lib/cart';
import { paymentMethodMeta, type KitchenStatus } from '../lib/types';

const statusMeta: Record<
  string,
  { label: string; color: string; icon: typeof ChefHat }
> = {
  queued: {
    label: 'Antrian',
    color: 'bg-sky-100 text-sky-800',
    icon: ListOrdered,
  },
  preparing: {
    label: 'Dimasak',
    color: 'bg-amber-100 text-amber-800',
    icon: ChefHat,
  },
  ready: {
    label: 'Siap',
    color: 'bg-emerald-100 text-emerald-800',
    icon: PackageCheck,
  },
  served: {
    label: 'Disajikan',
    color: 'bg-sky-100 text-sky-800',
    icon: CheckCircle2,
  },
  completed: {
    label: 'Selesai',
    color: 'bg-navy-100 text-navy-700',
    icon: CheckCircle2,
  },
};

export default function OrdersSection() {
  const { setTrackOpen, tableCode, orders } = useCart();

  const cards = orders
    .filter((o) => o.paymentStatus === 'settlement' && o.cashierStatus !== 'void')
    .slice(0, 6)
    .map((o) => ({
      id: o.id,
      table: o.tableCode ?? undefined,
      items: o.lines.map((l) => `${l.item.name} ×${l.qty}`).join(', '),
      status: o.kitchenStatus as KitchenStatus | string,
      eta: `~${o.etaMinutes} mnt`,
      total: o.total,
      pay: paymentMethodMeta[o.paymentMethod].label,
      source: o.source,
    }));

  return (
    <section id="orders" className="bg-cream py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">
              Live kitchen
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">
              Lacak pesanan Anda
            </h2>
            <p className="mt-3 max-w-lg text-navy-700/75">
              {tableCode
                ? `Status pesanan terkait Meja ${tableCode}.`
                : 'Pantau status dapur setelah pembayaran berhasil — dari antrian hingga disajikan.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTrackOpen(true)}
            className="inline-flex items-center justify-center rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-navy-800"
          >
            Cari pesanan
          </button>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((order) => {
            const meta = statusMeta[order.status] ?? statusMeta.preparing;
            const Icon = meta.icon;
            return (
              <div
                key={order.id}
                className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-950/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium uppercase tracking-wide text-navy-500">
                        {order.id}
                      </p>
                      <span className="rounded-full bg-navy-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-navy-600">
                        {order.source}
                      </span>
                    </div>
                    {order.table && (
                      <p className="mt-0.5 text-sm font-semibold text-navy-900">
                        Meja {order.table}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.color}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {meta.label}
                  </span>
                </div>
                <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-navy-700">
                  {order.items}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-navy-50 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-sm text-navy-600">
                    <Clock className="h-3.5 w-3.5" />
                    {order.eta}
                  </span>
                  <span className="font-semibold text-navy-950">
                    {formatIDR(order.total)}
                  </span>
                </div>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-navy-500">
                  <Wallet className="h-3 w-3" />
                  {order.pay}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
