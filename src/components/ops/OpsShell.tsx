import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChefHat,
  Coffee,
  LayoutDashboard,
  MonitorSmartphone,
  Wallet,
} from 'lucide-react';
import { useCart } from '../../lib/cart';

const roles = [
  { to: '/kasir', label: 'Kasir', icon: Wallet, short: 'POS' },
  { to: '/kitchen', label: 'Kitchen', icon: ChefHat, short: 'KDS' },
  { to: '/bar', label: 'Bar', icon: Coffee, short: 'Bar' },
  { to: '/admin', label: 'Admin', icon: LayoutDashboard, short: 'Ops' },
];

export default function OpsShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  const { orders } = useCart();
  const loc = useLocation();

  const paidWaiting = orders.filter(
    (o) => o.cashierStatus === 'paid' && o.paymentStatus === 'settlement'
  ).length;
  const inKitchen = orders.filter(
    (o) =>
      (o.cashierStatus === 'sent' || o.cashierStatus === 'ready') &&
      o.lines.some((l) => l.station === 'kitchen' && l.ticketStatus !== 'bumped')
  ).length;
  const inBar = orders.filter(
    (o) =>
      (o.cashierStatus === 'sent' || o.cashierStatus === 'ready') &&
      o.lines.some((l) => l.station === 'bar' && l.ticketStatus !== 'bumped')
  ).length;

  const badge: Record<string, number | undefined> = {
    '/kasir': paidWaiting + orders.filter((o) => o.cashierStatus === 'ready').length,
    '/kitchen': inKitchen,
    '/bar': inBar,
  };

  return (
    <div className="min-h-screen bg-[#0c0e1a] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c0e1a]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white font-display text-sm font-bold text-navy-900"
            >
              T1
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-semibold sm:text-lg">
                {title}
              </p>
              {subtitle && (
                <p className="truncate text-xs text-white/50">{subtitle}</p>
              )}
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            {roles.map((r) => {
              const Icon = r.icon;
              const active =
                r.to === '/'
                  ? loc.pathname === '/'
                  : loc.pathname.startsWith(r.to);
              const count = badge[r.to];
              return (
                <NavLink
                  key={r.to}
                  to={r.to}
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-white text-navy-900'
                      : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{r.label}</span>
                  <span className="sm:hidden">{r.short}</span>
                  {!!count && count > 0 && (
                    <span
                      className={`ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        active ? 'bg-accent text-white' : 'bg-mint text-white'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 text-xs text-white/40 lg:flex">
            <MonitorSmartphone className="h-3.5 w-3.5" />
            Live ops · Midtrans
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
        {children}
      </div>
    </div>
  );
}

export function StatPill({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  tone?: 'default' | 'mint' | 'amber' | 'rose';
}) {
  const tones = {
    default: 'bg-white/5 ring-white/10',
    mint: 'bg-emerald-500/15 ring-emerald-400/20 text-emerald-200',
    amber: 'bg-amber-500/15 ring-amber-400/20 text-amber-100',
    rose: 'bg-rose-500/15 ring-rose-400/20 text-rose-100',
  };
  return (
    <div className={`rounded-2xl p-4 ring-1 ${tones[tone]}`}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-white/50">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
        {value}
      </p>
    </div>
  );
}

export function timeAgo(iso?: string) {
  if (!iso) return '—';
  const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} mnt`;
  return `${Math.floor(m / 60)} jam`;
}
