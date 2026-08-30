import { useMemo } from 'react';
import {
  Activity,
  CircleDollarSign,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import OpsShell, { StatPill } from '../components/ops/OpsShell';
import { useCart } from '../lib/cart';
import { formatIDR, menuItems } from '../lib/data';
import { TABLES, paymentMethodMeta } from '../lib/types';

export default function AdminPage() {
  const { orders, resetDemoData } = useCart();

  const settled = orders.filter(
    (o) => o.paymentStatus === 'settlement' && o.cashierStatus !== 'void'
  );

  const revenue = settled.reduce((s, o) => s + o.total, 0);
  const avg = settled.length ? Math.round(revenue / settled.length) : 0;
  const activeTables = new Set(
    orders
      .filter(
        (o) =>
          o.tableCode &&
          !['completed', 'void'].includes(o.cashierStatus) &&
          o.paymentStatus === 'settlement'
      )
      .map((o) => o.tableCode)
  );

  const byMethod = useMemo(() => {
    const map = new Map<string, number>();
    settled.forEach((o) => {
      const label = paymentMethodMeta[o.paymentMethod].label;
      map.set(label, (map.get(label) || 0) + o.total);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [settled]);

  const topItems = useMemo(() => {
    const map = new Map<string, number>();
    settled.forEach((o) =>
      o.lines.forEach((l) => {
        map.set(l.item.name, (map.get(l.item.name) || 0) + l.qty);
      })
    );
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [settled]);

  const funnel = [
    {
      label: 'Paid (Midtrans)',
      n: orders.filter((o) => o.cashierStatus === 'paid').length,
    },
    {
      label: 'Sent stations',
      n: orders.filter((o) => o.cashierStatus === 'sent').length,
    },
    {
      label: 'Ready',
      n: orders.filter((o) => o.cashierStatus === 'ready').length,
    },
    {
      label: 'Served',
      n: orders.filter((o) => o.cashierStatus === 'served').length,
    },
    {
      label: 'Completed',
      n: orders.filter((o) => o.cashierStatus === 'completed').length,
    },
  ];

  return (
    <OpsShell
      title="Admin & analytics"
      subtitle="Ringkasan operasional cafe · QR → Midtrans → Kasir → Kitchen/Bar"
    >
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatPill label="Omzet settlement" value={formatIDR(revenue)} tone="mint" />
        <StatPill label="Orders" value={settled.length} />
        <StatPill label="Avg ticket" value={formatIDR(avg)} />
        <StatPill
          label="Meja aktif"
          value={`${activeTables.size}/${TABLES.length}`}
          tone="amber"
        />
      </div>

      {/* Flow diagram */}
      <div className="mb-6 overflow-hidden rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-mint" />
          <p className="text-sm font-semibold">Alur operasional live</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {[
            { to: '/', t: '1. Customer QR' },
            { to: '/', t: '2. Midtrans Pay' },
            { to: '/kasir', t: '3. Kasir' },
            { to: '/kitchen', t: '4a. Kitchen' },
            { to: '/bar', t: '4b. Bar' },
            { to: '/kasir', t: '5. Serve & close' },
          ].map((s, i) => (
            <div key={s.t} className="flex items-center gap-2">
              {i > 0 && <span className="text-white/30">→</span>}
              <Link
                to={s.to}
                className="rounded-full bg-white/10 px-3 py-1.5 font-medium text-white/90 transition hover:bg-white hover:text-navy-900"
              >
                {s.t}
              </Link>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-5 gap-2">
          {funnel.map((f) => (
            <div
              key={f.label}
              className="rounded-xl bg-black/20 px-2 py-3 text-center"
            >
              <p className="font-display text-xl font-semibold tabular-nums">
                {f.n}
              </p>
              <p className="mt-1 text-[10px] text-white/50">{f.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 lg:col-span-1">
          <div className="mb-3 flex items-center gap-2">
            <CircleDollarSign className="h-4 w-4 text-white/60" />
            <p className="text-sm font-semibold">Metode bayar</p>
          </div>
          <ul className="space-y-2">
            {byMethod.map(([label, amount]) => (
              <li key={label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-white/70">{label}</span>
                  <span className="font-semibold tabular-nums">
                    {formatIDR(amount)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-mint"
                    style={{
                      width: `${Math.max(8, (amount / (revenue || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </li>
            ))}
            {!byMethod.length && (
              <p className="text-sm text-white/40">Belum ada transaksi</p>
            )}
          </ul>
        </div>

        <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
          <div className="mb-3 flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-white/60" />
            <p className="text-sm font-semibold">Top menu</p>
          </div>
          <ul className="space-y-2.5">
            {topItems.map(([name, qty], i) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-xs font-bold">
                  {i + 1}
                </span>
                <span className="flex-1 truncate">{name}</span>
                <span className="font-bold tabular-nums text-white/80">
                  {qty}×
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-white/60" />
            <p className="text-sm font-semibold">Peta meja</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {TABLES.map((t) => {
              const busy = activeTables.has(t);
              const order = orders.find(
                (o) =>
                  o.tableCode === t &&
                  !['completed', 'void'].includes(o.cashierStatus)
              );
              return (
                <div
                  key={t}
                  className={`rounded-xl px-2 py-3 text-center text-xs font-semibold ring-1 ${
                    busy
                      ? 'bg-mint/20 text-emerald-100 ring-mint/30'
                      : 'bg-white/5 text-white/40 ring-white/10'
                  }`}
                >
                  {t}
                  {order && (
                    <p className="mt-0.5 text-[10px] font-normal opacity-80">
                      {order.cashierStatus}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <div>
          <p className="text-sm font-semibold">Menu catalog</p>
          <p className="text-xs text-white/50">
            {menuItems.length} item aktif · station auto-route coffee→bar,
            food→kitchen
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-900"
        >
          <RefreshCw className="h-4 w-4" /> Reset data demo
        </button>
      </div>
    </OpsShell>
  );
}
