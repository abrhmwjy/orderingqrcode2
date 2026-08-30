import { useEffect, useMemo, useState } from 'react';
import { Check, ChefHat, Coffee, Flame, Timer } from 'lucide-react';
import OpsShell, { StatPill, timeAgo } from '../components/ops/OpsShell';
import { useCart } from '../lib/cart';
import { formatIDR } from '../lib/data';
import type { LineTicketStatus, Station } from '../lib/types';

export default function StationPage({ station }: { station: Station }) {
  const { stationOrders, bumpLine, orders } = useCart();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  const list = stationOrders(station);

  const tickets = useMemo(() => {
    return list
      .map((o) => {
        const lines = o.lines.filter(
          (l) =>
            (l.station || 'kitchen') === station &&
            l.ticketStatus !== 'bumped'
        );
        if (!lines.length) return null;
        return { order: o, lines };
      })
      .filter(Boolean) as {
      order: (typeof list)[0];
      lines: (typeof list)[0]['lines'];
    }[];
  }, [list, station]);

  // keep now referenced for re-render freshness
  void now;

  const preparing = tickets.filter((t) =>
    t.lines.some((l) => l.ticketStatus === 'preparing')
  ).length;
  const queued = tickets.filter((t) =>
    t.lines.every((l) => l.ticketStatus === 'queued')
  ).length;
  const ready = orders.filter(
    (o) =>
      o.cashierStatus === 'ready' &&
      o.lines.some((l) => (l.station || 'kitchen') === station)
  ).length;

  const isBar = station === 'bar';
  const Icon = isBar ? Coffee : ChefHat;

  const nextStatus = (s: LineTicketStatus): LineTicketStatus | null => {
    if (s === 'queued') return 'preparing';
    if (s === 'preparing') return 'ready';
    if (s === 'ready') return 'bumped';
    return null;
  };

  const actionLabel = (s: LineTicketStatus) => {
    if (s === 'queued') return 'Mulai';
    if (s === 'preparing') return 'Siap';
    if (s === 'ready') return 'Bump / pass';
    return '';
  };

  return (
    <OpsShell
      title={isBar ? 'Bar station' : 'Kitchen display'}
      subtitle={
        isBar
          ? 'Kopi & minuman · ticket dari QR/Midtrans & POS'
          : 'Mains, pastry, dessert · KDS operational'
      }
    >
      <div className="mb-5 grid grid-cols-3 gap-3">
        <StatPill label="Antri" value={queued} tone="amber" />
        <StatPill label="Proses" value={preparing} tone="default" />
        <StatPill label="Ready pass" value={ready} tone="mint" />
      </div>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl bg-white/5 py-24 text-center ring-1 ring-white/10">
          <Icon className="mb-3 h-10 w-10 text-white/30" />
          <p className="font-display text-xl text-white/70">Stasiun sepi</p>
          <p className="mt-1 max-w-sm text-sm text-white/40">
            Ticket muncul otomatis setelah customer bayar Midtrans atau kasir
            kirim dari POS.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tickets.map(({ order, lines }) => {
            const ageMin = Math.floor(
              (Date.now() - new Date(order.sentAt || order.paidAt || order.createdAt).getTime()) /
                60000
            );
            const urgent = ageMin >= 12;
            const warn = ageMin >= 7;
            return (
              <article
                key={order.id}
                className={`flex flex-col overflow-hidden rounded-2xl bg-white text-navy-950 shadow-lg ring-2 ${
                  urgent
                    ? 'ring-rose-400'
                    : warn
                      ? 'ring-amber-400'
                      : 'ring-transparent'
                }`}
              >
                <header
                  className={`flex items-center justify-between px-4 py-3 ${
                    urgent
                      ? 'bg-rose-600 text-white'
                      : warn
                        ? 'bg-amber-500 text-white'
                        : isBar
                          ? 'bg-[#0a3d62] text-white'
                          : 'bg-navy-900 text-white'
                  }`}
                >
                  <div>
                    <p className="font-display text-lg font-semibold">
                      {order.tableCode
                        ? `Meja ${order.tableCode}`
                        : 'TAKEAWAY'}
                    </p>
                    <p className="text-xs opacity-80">
                      {order.id} · {order.customer.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="inline-flex items-center gap-1 text-sm font-bold">
                      <Timer className="h-3.5 w-3.5" />
                      {timeAgo(order.sentAt || order.paidAt)}
                    </p>
                    <p className="text-[10px] uppercase opacity-80">
                      ETA {order.etaMinutes} mnt
                    </p>
                  </div>
                </header>

                <ul className="flex-1 divide-y divide-navy-100">
                  {lines.map((l) => {
                    const next = nextStatus(l.ticketStatus || 'queued');
                    return (
                      <li key={l.item.id} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-lg font-bold leading-tight">
                              <span className="mr-1.5 inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-navy-900 px-1.5 text-sm text-white">
                                {l.qty}
                              </span>
                              {l.item.name}
                            </p>
                            {l.note && (
                              <p className="mt-1 text-sm font-medium text-rose-600">
                                ※ {l.note}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-navy-500">
                              {l.item.prepMinutes} mnt ·{' '}
                              {formatIDR(l.item.price)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              l.ticketStatus === 'ready'
                                ? 'bg-emerald-100 text-emerald-800'
                                : l.ticketStatus === 'preparing'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-navy-100 text-navy-600'
                            }`}
                          >
                            {l.ticketStatus}
                          </span>
                        </div>
                        {next && (
                          <button
                            type="button"
                            onClick={() =>
                              bumpLine(order.id, l.item.id, next)
                            }
                            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition ${
                              next === 'preparing'
                                ? 'bg-amber-500 hover:bg-amber-600'
                                : next === 'ready'
                                  ? 'bg-emerald-600 hover:bg-emerald-700'
                                  : 'bg-navy-900 hover:bg-navy-800'
                            }`}
                          >
                            {next === 'preparing' ? (
                              <Flame className="h-4 w-4" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                            {actionLabel(l.ticketStatus || 'queued')}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {order.notes && (
                  <div className="border-t border-navy-100 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900">
                    Order note: {order.notes}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </OpsShell>
  );
}
