import { useMemo, useState } from 'react';
import {
  Banknote,
  Bell,
  Check,
  ChefHat,
  CreditCard,
  Minus,
  Plus,
  Printer,
  QrCode,
  Send,
  Trash2,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import OpsShell, { StatPill, timeAgo } from '../components/ops/OpsShell';
import { useCart } from '../lib/cart';
import { formatIDR, menuItems } from '../lib/data';
import {
  TABLES,
  calcFees,
  paymentMethodMeta,
  type CartLine,
  type PaymentMethod,
  type PlacedOrder,
} from '../lib/types';

type Tab = 'queue' | 'pos' | 'history';

export default function KasirPage() {
  const {
    orders,
    sendToStations,
    setCashierStatus,
    voidOrder,
    createPosOrder,
    showToast,
  } = useCart();
  const [tab, setTab] = useState<Tab>('queue');
  const [selected, setSelected] = useState<string | null>(null);

  const queue = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.paymentStatus === 'settlement' &&
          !['completed', 'void'].includes(o.cashierStatus)
      ),
    [orders]
  );

  const history = useMemo(
    () =>
      orders.filter((o) =>
        ['completed', 'void', 'served'].includes(o.cashierStatus)
      ),
    [orders]
  );

  const stats = {
    paid: orders.filter((o) => o.cashierStatus === 'paid').length,
    sent: orders.filter((o) => o.cashierStatus === 'sent').length,
    ready: orders.filter((o) => o.cashierStatus === 'ready').length,
    today: orders
      .filter((o) => o.paymentStatus === 'settlement' && o.cashierStatus !== 'void')
      .reduce((s, o) => s + o.total, 0),
  };

  const active = orders.find((o) => o.id === selected) ?? queue[0] ?? null;

  return (
    <OpsShell
      title="Kasir / Front counter"
      subtitle="Konfirmasi Midtrans · kirim ke kitchen/bar · sajikan"
    >
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatPill label="Menunggu kirim" value={stats.paid} tone="amber" />
        <StatPill label="Di stasiun" value={stats.sent} tone="default" />
        <StatPill label="Siap disajikan" value={stats.ready} tone="mint" />
        <StatPill label="Omzet sesi" value={formatIDR(stats.today)} tone="default" />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            { id: 'queue', label: 'Antrian live' },
            { id: 'pos', label: 'POS walk-in' },
            { id: 'history', label: 'Riwayat' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === t.id
                ? 'bg-white text-navy-900'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'queue' && (
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="space-y-2 lg:col-span-2">
            {queue.length === 0 && (
              <div className="rounded-2xl bg-white/5 p-8 text-center text-sm text-white/50 ring-1 ring-white/10">
                Tidak ada antrian. Pesanan QR + Midtrans akan muncul di sini.
              </div>
            )}
            {queue.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelected(o.id)}
                className={`w-full rounded-2xl p-4 text-left ring-1 transition ${
                  active?.id === o.id
                    ? 'bg-white text-navy-950 ring-white'
                    : 'bg-white/5 text-white ring-white/10 hover:bg-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{o.id}</p>
                    <p
                      className={`text-xs ${
                        active?.id === o.id ? 'text-navy-600' : 'text-white/50'
                      }`}
                    >
                      {o.customer.name || 'Tamu'} ·{' '}
                      {o.tableCode ? `Meja ${o.tableCode}` : o.orderType}
                    </p>
                  </div>
                  <CashierBadge status={o.cashierStatus} invert={active?.id === o.id} />
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className={active?.id === o.id ? 'text-navy-600' : 'text-white/60'}>
                    {timeAgo(o.paidAt || o.createdAt)}
                  </span>
                  <span className="font-bold tabular-nums">{formatIDR(o.total)}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-3">
            {active ? (
              <OrderDetail
                order={active}
                onSend={() => sendToStations(active.id)}
                onServe={() => setCashierStatus(active.id, 'served')}
                onComplete={() => setCashierStatus(active.id, 'completed')}
                onVoid={() => {
                  if (confirm(`Batalkan ${active.id}?`))
                    voidOrder(active.id, 'Void kasir');
                }}
                onPrint={() => showToast(`Struk ${active.id} dikirim ke printer (demo)`)}
              />
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl bg-white/5 text-white/40 ring-1 ring-white/10">
                Pilih pesanan
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'pos' && <PosPanel onSubmit={createPosOrder} />}

      {tab === 'history' && (
        <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase tracking-wide text-white/50">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Tamu</th>
                <th className="px-4 py-3">Bayar</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {history.map((o) => (
                <tr key={o.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-medium">{o.id}</td>
                  <td className="px-4 py-3 text-white/70">
                    {o.customer.name}
                    {o.tableCode ? ` · ${o.tableCode}` : ''}
                  </td>
                  <td className="px-4 py-3 text-white/70">
                    {paymentMethodMeta[o.paymentMethod].label}
                  </td>
                  <td className="px-4 py-3">
                    <CashierBadge status={o.cashierStatus} />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatIDR(o.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </OpsShell>
  );
}

function CashierBadge({
  status,
  invert,
}: {
  status: PlacedOrder['cashierStatus'];
  invert?: boolean;
}) {
  const map: Record<string, string> = {
    paid: 'bg-amber-400/20 text-amber-200',
    sent: 'bg-sky-400/20 text-sky-200',
    ready: 'bg-emerald-400/20 text-emerald-200',
    served: 'bg-violet-400/20 text-violet-200',
    completed: 'bg-white/10 text-white/70',
    void: 'bg-rose-400/20 text-rose-200',
  };
  const inv = invert ? 'bg-navy-900 text-white' : map[status] || map.paid;
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${inv}`}>
      {status}
    </span>
  );
}

function OrderDetail({
  order,
  onSend,
  onServe,
  onComplete,
  onVoid,
  onPrint,
}: {
  order: PlacedOrder;
  onSend: () => void;
  onServe: () => void;
  onComplete: () => void;
  onVoid: () => void;
  onPrint: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 text-navy-950 shadow-xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
            Detail pesanan
          </p>
          <h2 className="font-display text-2xl font-semibold">{order.id}</h2>
          <p className="mt-1 text-sm text-navy-600">
            Midtrans {order.midtransOrderId} ·{' '}
            {paymentMethodMeta[order.paymentMethod].label} ·{' '}
            <span className="font-semibold text-emerald-700">
              {order.paymentStatus}
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-navy-500">Total</p>
          <p className="font-display text-2xl font-semibold">
            {formatIDR(order.total)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-navy-900 px-3 py-1 font-semibold text-white">
          {order.orderType === 'dine-in' ? 'Dine-in' : 'Takeaway'}
        </span>
        {order.tableCode && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
            <QrCode className="h-3 w-3" /> Meja {order.tableCode}
          </span>
        )}
        <span className="rounded-full bg-navy-100 px-3 py-1 font-semibold text-navy-700">
          {order.source.toUpperCase()}
        </span>
        <span className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent">
          {order.customer.name} · {order.customer.phone}
        </span>
      </div>

      <ul className="mt-5 space-y-2 border-t border-navy-100 pt-4">
        {order.lines.map((l) => (
          <li
            key={l.item.id}
            className="flex items-center gap-3 rounded-xl bg-navy-50/80 px-3 py-2.5"
          >
            <img
              src={l.item.image}
              alt=""
              className="h-11 w-11 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {l.qty}× {l.item.name}
              </p>
              <p className="text-xs text-navy-500">
                {(l.station || 'kitchen').toUpperCase()} · {l.ticketStatus}
                {l.note ? ` · ${l.note}` : ''}
              </p>
            </div>
            <span className="text-sm font-bold tabular-nums">
              {formatIDR(l.item.price * l.qty)}
            </span>
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Catatan: {order.notes}
        </p>
      )}

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {order.cashierStatus === 'paid' && (
          <button
            type="button"
            onClick={onSend}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 py-3 text-sm font-semibold text-white"
          >
            <Send className="h-4 w-4" /> Kirim kitchen & bar
          </button>
        )}
        {(order.cashierStatus === 'ready' || order.cashierStatus === 'sent') && (
          <button
            type="button"
            onClick={onServe}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-mint py-3 text-sm font-semibold text-white"
          >
            <UtensilsCrossed className="h-4 w-4" /> Tandai disajikan
          </button>
        )}
        {(order.cashierStatus === 'served' || order.cashierStatus === 'ready') && (
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 py-3 text-sm font-semibold text-white"
          >
            <Check className="h-4 w-4" /> Selesai / close bill
          </button>
        )}
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-navy-200 py-3 text-sm font-semibold text-navy-800"
        >
          <Printer className="h-4 w-4" /> Cetak struk
        </button>
        <button
          type="button"
          onClick={onVoid}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 py-3 text-sm font-semibold text-rose-600 sm:col-span-2"
        >
          <XCircle className="h-4 w-4" /> Void / batalkan
        </button>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-navy-50 px-3 py-2.5 text-xs text-navy-600">
        <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Alur: Customer bayar Midtrans → Kasir verifikasi → Kirim ke Kitchen/Bar →
        Siap → Sajikan → Close.
      </div>
    </div>
  );
}

function PosPanel({
  onSubmit,
}: {
  onSubmit: (p: {
    lines: CartLine[];
    customer: { name: string; phone: string; email: string };
    tableCode: string | null;
    orderType: 'dine-in' | 'takeaway';
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => void;
}) {
  const [posLines, setPosLines] = useState<CartLine[]>([]);
  const [name, setName] = useState('Walk-in');
  const [phone, setPhone] = useState('080000000000');
  const [table, setTable] = useState('A1');
  const [type, setType] = useState<'dine-in' | 'takeaway'>('dine-in');
  const [pay, setPay] = useState<PaymentMethod>('cash');
  const [notes, setNotes] = useState('');

  const sub = posLines.reduce((s, l) => s + l.item.price * l.qty, 0);
  const fees = calcFees(sub);

  const add = (id: string) => {
    const item = menuItems.find((m) => m.id === id)!;
    setPosLines((prev) => {
      const ex = prev.find((l) => l.item.id === id);
      if (ex)
        return prev.map((l) =>
          l.item.id === id ? { ...l, qty: l.qty + 1 } : l
        );
      return [...prev, { item, qty: 1 }];
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/50">
          Pilih menu cepat
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {menuItems.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => add(m.id)}
              className="flex items-center gap-2 rounded-xl bg-white/5 p-2 text-left ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <img src={m.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{m.name}</p>
                <p className="text-xs text-white/50">{formatIDR(m.price)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 text-navy-950 lg:col-span-2">
        <p className="font-display text-lg font-semibold">Ticket POS</p>
        <div className="mt-3 space-y-2">
          {posLines.length === 0 && (
            <p className="py-6 text-center text-sm text-navy-500">Belum ada item</p>
          )}
          {posLines.map((l) => (
            <div key={l.item.id} className="flex items-center gap-2 text-sm">
              <span className="flex-1 truncate font-medium">{l.item.name}</span>
              <button
                type="button"
                className="rounded-full bg-navy-100 p-1"
                onClick={() =>
                  setPosLines((p) =>
                    p
                      .map((x) =>
                        x.item.id === l.item.id
                          ? { ...x, qty: x.qty - 1 }
                          : x
                      )
                      .filter((x) => x.qty > 0)
                  )
                }
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-5 text-center font-bold">{l.qty}</span>
              <button
                type="button"
                className="rounded-full bg-navy-100 p-1"
                onClick={() =>
                  setPosLines((p) =>
                    p.map((x) =>
                      x.item.id === l.item.id ? { ...x, qty: x.qty + 1 } : x
                    )
                  )
                }
              >
                <Plus className="h-3 w-3" />
              </button>
              <button
                type="button"
                className="p-1 text-rose-500"
                onClick={() =>
                  setPosLines((p) => p.filter((x) => x.item.id !== l.item.id))
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 space-y-2 border-t border-navy-100 pt-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            placeholder="Nama"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            placeholder="HP"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'dine-in' | 'takeaway')}
              className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
            >
              <option value="dine-in">Dine-in</option>
              <option value="takeaway">Takeaway</option>
            </select>
            <select
              value={table}
              onChange={(e) => setTable(e.target.value)}
              className="rounded-xl border border-navy-200 px-3 py-2 text-sm"
              disabled={type !== 'dine-in'}
            >
              {TABLES.map((t) => (
                <option key={t} value={t}>
                  Meja {t}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPay('cash')}
              className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold ${
                pay === 'cash' ? 'bg-mint text-white' : 'bg-navy-100'
              }`}
            >
              <Banknote className="h-3.5 w-3.5" /> Tunai
            </button>
            <button
              type="button"
              onClick={() => setPay('qris')}
              className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold ${
                pay === 'qris' ? 'bg-navy-900 text-white' : 'bg-navy-100'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" /> Midtrans QRIS
            </button>
          </div>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm"
            placeholder="Catatan"
          />
        </div>

        <div className="mt-3 flex justify-between text-sm font-bold">
          <span>Total</span>
          <span>{formatIDR(fees.total)}</span>
        </div>
        <button
          type="button"
          disabled={!posLines.length}
          onClick={() => {
            onSubmit({
              lines: posLines,
              customer: { name, phone, email: '' },
              tableCode: type === 'dine-in' ? table : null,
              orderType: type,
              paymentMethod: pay,
              notes: notes || undefined,
            });
            setPosLines([]);
            setNotes('');
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          <ChefHat className="h-4 w-4" /> Bayar & kirim ke stasiun
        </button>
      </div>
    </div>
  );
}
