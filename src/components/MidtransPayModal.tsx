import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { formatIDR } from '../lib/data';
import { useCart } from '../lib/cart';
import {
  paymentMethodMeta,
  type PaymentMethod,
} from '../lib/types';
import FlowSteps from './FlowSteps';

type PayPhase = 'select' | 'process' | 'confirm';

const methods: {
  id: PaymentMethod;
  icon: 'wallet' | 'qr' | 'bank' | 'card';
  desc: string;
}[] = [
  { id: 'gopay', icon: 'wallet', desc: 'Saldo GoPay / GoPay Coins' },
  { id: 'qris', icon: 'qr', desc: 'Scan satu QR untuk semua e-wallet' },
  { id: 'shopeepay', icon: 'wallet', desc: 'Bayar dengan ShopeePay' },
  { id: 'bca_va', icon: 'bank', desc: 'Transfer VA BCA otomatis' },
  { id: 'bni_va', icon: 'bank', desc: 'Transfer VA BNI otomatis' },
  { id: 'bri_va', icon: 'bank', desc: 'Transfer VA BRI otomatis' },
  { id: 'mandiri_va', icon: 'bank', desc: 'Transfer VA Mandiri / Livin' },
  { id: 'credit_card', icon: 'card', desc: 'Visa, Mastercard, JCB, Amex' },
];

function IconFor({ type }: { type: string }) {
  if (type === 'wallet') return <Wallet className="h-5 w-5" />;
  if (type === 'qr') return <QrCode className="h-5 w-5" />;
  if (type === 'card') return <CreditCard className="h-5 w-5" />;
  return <Smartphone className="h-5 w-5" />;
}

function genVA(method: PaymentMethod) {
  const prefix =
    method === 'bca_va'
      ? '70012'
      : method === 'bni_va'
        ? '98808'
        : method === 'bri_va'
          ? '88810'
          : method === 'mandiri_va'
            ? '89508'
            : '88000';
  const rest = Array.from({ length: 11 }, () =>
    Math.floor(Math.random() * 10)
  ).join('');
  return `${prefix}${rest}`;
}

export default function MidtransPayModal() {
  const {
    flow,
    closeFlow,
    backToCheckout,
    completePayment,
    total,
    customer,
    selectedPayment,
    setSelectedPayment,
    tableCode,
    orderType,
  } = useCart();

  const open = flow === 'payment';
  const [phase, setPhase] = useState<PayPhase>('select');
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [card, setCard] = useState({ number: '', exp: '', cvv: '', name: '' });
  const vaNumber = useMemo(
    () => genVA(selectedPayment),
    // regenerate when entering confirm for VA methods
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedPayment, phase]
  );

  useEffect(() => {
    if (!open) {
      setPhase('select');
      setProgress(0);
      setCopied(false);
    }
  }, [open]);

  useEffect(() => {
    if (phase !== 'process') return;
    setProgress(0);
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / 2200) * 100);
      setProgress(p);
      if (p >= 100) {
        window.clearInterval(id);
        setPhase('confirm');
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [phase]);

  const meta = paymentMethodMeta[selectedPayment];
  const isVA = selectedPayment.endsWith('_va');
  const isCard = selectedPayment === 'credit_card';
  const isQR = selectedPayment === 'qris' || selectedPayment === 'gopay';

  const startPay = () => {
    if (isCard) {
      const digits = card.number.replace(/\s/g, '');
      if (digits.length < 15 || card.exp.length < 4 || card.cvv.length < 3) {
        return;
      }
    }
    setPhase('process');
  };

  const finish = () => {
    completePayment(selectedPayment);
  };

  const copyVA = async () => {
    try {
      await navigator.clipboard.writeText(vaNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(true);
    }
  };

  const groups = useMemo(() => {
    const map = new Map<string, typeof methods>();
    methods.forEach((m) => {
      const g = paymentMethodMeta[m.id].group;
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(m);
    });
    return Array.from(map.entries());
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-navy-950/55 backdrop-blur-sm"
            onClick={closeFlow}
          />
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-0 z-[90] mx-auto flex w-full max-w-[720px] flex-col bg-[#f7f7f9] shadow-2xl sm:inset-y-4 sm:rounded-3xl sm:ring-1 sm:ring-black/10 md:max-w-[840px]"
          >
            {/* Midtrans-like header */}
            <div className="border-b border-black/5 bg-white px-5 pb-4 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    phase === 'select' ? backToCheckout() : setPhase('select')
                  }
                  className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-navy-700 hover:bg-navy-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {phase === 'select' ? 'Checkout' : 'Metode'}
                </button>
                <button
                  type="button"
                  onClick={closeFlow}
                  className="rounded-full p-2 hover:bg-navy-50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#0a3d62] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                      midtrans
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700">
                      <Lock className="h-3 w-3" /> Snap Secure
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-navy-500">Merchant</p>
                  <p className="font-display text-base font-semibold text-navy-950">
                    T.One Coffee & Roastery
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-navy-500">Total</p>
                  <p className="font-display text-xl font-semibold text-navy-950">
                    {formatIDR(total)}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <FlowSteps current={3} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {phase === 'select' && (
                <div className="space-y-5 p-5">
                  <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                    <p className="text-xs text-navy-500">Pembayar</p>
                    <p className="font-semibold text-navy-900">
                      {customer.name || 'Tamu'}
                    </p>
                    <p className="text-sm text-navy-600">
                      {customer.phone}
                      {orderType === 'dine-in' && tableCode
                        ? ` · Meja ${tableCode}`
                        : orderType === 'takeaway'
                          ? ' · Takeaway'
                          : ''}
                    </p>
                  </div>

                  {groups.map(([group, list]) => (
                    <div key={group}>
                      <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-navy-500">
                        {group}
                      </p>
                      <div className="space-y-2">
                        {list.map((m) => {
                          const info = paymentMethodMeta[m.id];
                          const active = selectedPayment === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setSelectedPayment(m.id)}
                              className={`flex w-full items-center gap-3 rounded-2xl border bg-white px-3.5 py-3 text-left transition ${
                                active
                                  ? 'border-navy-900 shadow-md ring-2 ring-navy-900/10'
                                  : 'border-transparent shadow-sm ring-1 ring-black/5 hover:ring-navy-200'
                              }`}
                            >
                              <span
                                className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                                style={{ background: info.color }}
                              >
                                <IconFor type={m.icon} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-navy-950">
                                    {info.label}
                                  </p>
                                  {info.badge && (
                                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                      {info.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-navy-500">{m.desc}</p>
                              </div>
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                                  active
                                    ? 'border-navy-900 bg-navy-900 text-white'
                                    : 'border-navy-200'
                                }`}
                              >
                                {active && <Check className="h-3 w-3" strokeWidth={3} />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {isCard && (
                    <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                      <p className="text-sm font-semibold text-navy-900">
                        Detail kartu
                      </p>
                      <input
                        value={card.number}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                          const spaced = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
                          setCard({ ...card, number: spaced });
                        }}
                        placeholder="Nomor kartu"
                        className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-navy-900/15"
                      />
                      <input
                        value={card.name}
                        onChange={(e) => setCard({ ...card, name: e.target.value })}
                        placeholder="Nama di kartu"
                        className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-navy-900/15"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={card.exp}
                          onChange={(e) => {
                            let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                            if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                            setCard({ ...card, exp: v });
                          }}
                          placeholder="MM/YY"
                          className="rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-navy-900/15"
                        />
                        <input
                          value={card.cvv}
                          onChange={(e) =>
                            setCard({
                              ...card,
                              cvv: e.target.value.replace(/\D/g, '').slice(0, 4),
                            })
                          }
                          placeholder="CVV"
                          className="rounded-xl border border-navy-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-navy-900/15"
                        />
                      </div>
                      <p className="text-[11px] text-navy-500">
                        Demo mode — gunakan nomor apa saja (min. 15 digit).
                      </p>
                    </div>
                  )}
                </div>
              )}

              {phase === 'process' && (
                <div className="flex h-full flex-col items-center justify-center px-8 py-16 text-center">
                  <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
                    <svg className="absolute inset-0 -rotate-90" viewBox="0 0 80 80">
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="#e8eaf4"
                        strokeWidth="6"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="#1a1f4a"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={213}
                        strokeDashoffset={213 - (213 * progress) / 100}
                      />
                    </svg>
                    <Loader2 className="h-7 w-7 animate-spin text-navy-900" />
                  </div>
                  <p className="font-display text-xl font-semibold text-navy-950">
                    Menghubungkan Midtrans…
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-navy-600">
                    Menyiapkan {meta.label}. Jangan tutup halaman ini.
                  </p>
                  <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-navy-100">
                    <div
                      className="h-full rounded-full bg-navy-900 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {phase === 'confirm' && (
                <div className="space-y-4 p-5">
                  <div className="rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-black/5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
                      Selesaikan pembayaran
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-navy-950">
                      {formatIDR(total)}
                    </p>
                    <p className="mt-1 text-sm text-navy-600">{meta.label}</p>
                  </div>

                  {isQR && (
                    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                      <div className="mx-auto flex aspect-square w-52 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-950 to-navy-800 p-4">
                        <div className="relative h-full w-full rounded-xl bg-white p-3">
                          {/* Fake QR grid */}
                          <svg viewBox="0 0 100 100" className="h-full w-full">
                            <rect width="100" height="100" fill="white" />
                            {[
                              [8, 8],
                              [68, 8],
                              [8, 68],
                            ].map(([x, y], i) => (
                              <g key={i}>
                                <rect
                                  x={x}
                                  y={y}
                                  width="24"
                                  height="24"
                                  rx="2"
                                  fill="#0f1229"
                                />
                                <rect
                                  x={x + 5}
                                  y={y + 5}
                                  width="14"
                                  height="14"
                                  fill="white"
                                />
                                <rect
                                  x={x + 8}
                                  y={y + 8}
                                  width="8"
                                  height="8"
                                  fill="#0f1229"
                                />
                              </g>
                            ))}
                            {Array.from({ length: 48 }).map((_, i) => {
                              const x = 34 + (i % 8) * 4.5;
                              const y = 34 + Math.floor(i / 8) * 4.5;
                              // deterministic pseudo-pattern
                              if ((i * 7 + 3) % 5 !== 0)
                                return (
                                  <rect
                                    key={i}
                                    x={x}
                                    y={y}
                                    width="3.2"
                                    height="3.2"
                                    fill="#0f1229"
                                  />
                                );
                              return null;
                            })}
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-navy-900 shadow">
                              {selectedPayment === 'gopay' ? 'GoPay' : 'QRIS'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="mt-4 text-center text-sm text-navy-600">
                        Buka aplikasi e-wallet dan scan QR di atas.
                        <br />
                        <span className="text-xs text-navy-400">
                          (Demo — klik konfirmasi di bawah)
                        </span>
                      </p>
                    </div>
                  )}

                  {isVA && (
                    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
                        Nomor Virtual Account
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <p className="flex-1 break-all font-mono text-lg font-bold tracking-wide text-navy-950">
                          {vaNumber}
                        </p>
                        <button
                          type="button"
                          onClick={copyVA}
                          className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copied ? 'Disalin' : 'Salin'}
                        </button>
                      </div>
                      <ol className="mt-4 space-y-2 text-xs leading-relaxed text-navy-600">
                        <li>1. Buka m-banking / internet banking Anda</li>
                        <li>2. Pilih Transfer → Virtual Account</li>
                        <li>3. Tempel nomor VA dan bayar sesuai nominal</li>
                        <li>4. Status akan update otomatis (settlement)</li>
                      </ol>
                    </div>
                  )}

                  {isCard && (
                    <div className="rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-black/5">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <ShieldCheck className="h-6 w-6" />
                      </div>
                      <p className="font-semibold text-navy-900">
                        3-D Secure siap diverifikasi
                      </p>
                      <p className="mt-1 text-sm text-navy-600">
                        Kartu {card.number.slice(-4) || '••••'} · {card.exp || 'MM/YY'}
                      </p>
                    </div>
                  )}

                  {selectedPayment === 'shopeepay' && (
                    <div className="rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-black/5">
                      <p className="text-sm text-navy-600">
                        Anda akan dialihkan ke aplikasi ShopeePay untuk
                        mengonfirmasi pembayaran {formatIDR(total)}.
                      </p>
                    </div>
                  )}

                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Simulasi Midtrans Snap sandbox. Di produksi, charge & webhook
                    settlement ditangani server Anda.
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-black/5 bg-white px-5 py-4">
              {phase === 'select' && (
                <button
                  type="button"
                  onClick={startPay}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0a3d62] py-3.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
                >
                  Bayar dengan {meta.label}
                </button>
              )}
              {phase === 'confirm' && (
                <button
                  type="button"
                  onClick={finish}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-mint py-3.5 text-sm font-semibold text-white shadow-lg shadow-mint/25 transition hover:brightness-105"
                >
                  <Check className="h-4 w-4" strokeWidth={3} />
                  Konfirmasi pembayaran berhasil
                </button>
              )}
              {phase === 'process' && (
                <div className="py-2 text-center text-xs text-navy-500">
                  Memproses transaksi aman…
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
