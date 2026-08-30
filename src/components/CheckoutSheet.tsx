import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { formatIDR } from '../lib/data';
import { useCart } from '../lib/cart';
import FlowSteps from './FlowSteps';

export default function CheckoutSheet() {
  const {
    flow,
    closeFlow,
    backToCart,
    goPayment,
    lines,
    customer,
    setCustomer,
    orderType,
    tableCode,
    setQrOpen,
    orderNotes,
    setOrderNotes,
    subtotal,
    serviceFee,
    tax,
    total,
    etaMinutes,
  } = useCart();

  const open = flow === 'checkout';
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!customer.name.trim() || customer.name.trim().length < 2) {
      e.name = 'Nama minimal 2 karakter';
    }
    if (!/^08\d{8,12}$/.test(customer.phone.replace(/\s|-/g, ''))) {
      e.phone = 'Nomor HP diawali 08 (10–14 digit)';
    }
    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      e.email = 'Format email tidak valid';
    }
    if (orderType === 'dine-in' && !tableCode) {
      e.table = 'Scan QR meja dulu untuk dine-in';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onContinue = () => {
    if (!validate()) return;
    goPayment();
  };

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
            <div className="border-b border-navy-100 bg-white px-5 pb-4 pt-4">
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={backToCart}
                  className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-navy-700 hover:bg-navy-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={closeFlow}
                  className="rounded-full p-2 text-navy-600 hover:bg-navy-50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <h2 className="font-display text-xl font-semibold text-navy-950">
                Detail pesanan
              </h2>
              <p className="mt-1 text-sm text-navy-600">
                Isi data singkat sebelum bayar via Midtrans
              </p>
              <div className="mt-4">
                <FlowSteps current={2} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {/* Summary chips */}
              <div className="mb-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">
                  {orderType === 'dine-in' ? 'Dine-in' : 'Takeaway'}
                </span>
                {tableCode && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    Meja {tableCode}
                  </span>
                )}
                <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                  ETA ~{etaMinutes} mnt
                </span>
                <span className="rounded-full bg-navy-100 px-3 py-1 text-xs font-semibold text-navy-700">
                  {lines.reduce((s, l) => s + l.qty, 0)} item
                </span>
              </div>

              {orderType === 'dine-in' && !tableCode && (
                <button
                  type="button"
                  onClick={() => {
                    closeFlow();
                    setQrOpen(true);
                  }}
                  className="mb-4 w-full rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-left text-sm text-amber-900"
                >
                  <p className="font-semibold">Meja belum ditautkan</p>
                  <p className="text-xs opacity-80">Ketuk untuk scan QR meja</p>
                  {errors.table && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.table}</p>
                  )}
                </button>
              )}

              <div className="space-y-3">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-500">
                    <User className="h-3.5 w-3.5" /> Nama
                  </span>
                  <input
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                    placeholder="Nama untuk panggilan pesanan"
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-navy-900/15 ${
                      errors.name ? 'border-red-400' : 'border-navy-200'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                  )}
                </label>

                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-500">
                    <Phone className="h-3.5 w-3.5" /> WhatsApp / HP
                  </span>
                  <input
                    value={customer.phone}
                    onChange={(e) =>
                      setCustomer({ ...customer, phone: e.target.value })
                    }
                    placeholder="08xxxxxxxxxx"
                    inputMode="tel"
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-navy-900/15 ${
                      errors.phone ? 'border-red-400' : 'border-navy-200'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </label>

                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-500">
                    <Mail className="h-3.5 w-3.5" /> Email{' '}
                    <span className="font-normal normal-case">(opsional · e-receipt)</span>
                  </span>
                  <input
                    value={customer.email}
                    onChange={(e) =>
                      setCustomer({ ...customer, email: e.target.value })
                    }
                    placeholder="nama@email.com"
                    inputMode="email"
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-navy-900/15 ${
                      errors.email ? 'border-red-400' : 'border-navy-200'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </label>

                <label className="block">
                  <span className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-navy-500">
                    Catatan pesanan
                  </span>
                  <textarea
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    rows={2}
                    placeholder="Alergi, request sendok ekstra, dll."
                    className="w-full resize-none rounded-xl border border-navy-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-navy-900/15"
                  />
                </label>
              </div>

              {/* Mini order list */}
              <div className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-navy-950/5">
                <p className="text-xs font-semibold uppercase tracking-wide text-navy-500">
                  Ringkasan item
                </p>
                <ul className="mt-3 space-y-2.5">
                  {lines.map((l) => (
                    <li key={l.item.id} className="flex items-center gap-3 text-sm">
                      <img
                        src={l.item.image}
                        alt=""
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-navy-900">
                          {l.qty}× {l.item.name}
                        </p>
                        {l.note && (
                          <p className="truncate text-xs text-navy-500">{l.note}</p>
                        )}
                      </div>
                      <span className="shrink-0 font-semibold text-navy-800">
                        {formatIDR(l.item.price * l.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 border-t border-navy-50 pt-3 text-sm">
                  <div className="flex justify-between text-navy-600">
                    <span>Subtotal</span>
                    <span>{formatIDR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-navy-600">
                    <span>Service + PB1</span>
                    <span>{formatIDR(serviceFee + tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-navy-950">
                    <span>Total bayar</span>
                    <span>{formatIDR(total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-navy-50 px-4 py-3 text-xs leading-relaxed text-navy-700">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                <p>
                  Pembayaran diproses Midtrans (PCI-DSS). Kami tidak menyimpan nomor
                  kartu Anda. Setelah settlement, dapur langsung menyiapkan pesanan.
                </p>
              </div>
            </div>

            <div className="border-t border-navy-100 bg-white px-5 py-4">
              <button
                type="button"
                onClick={onContinue}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 py-3.5 text-sm font-semibold text-white shadow-lg shadow-navy-900/25 transition hover:bg-navy-800"
              >
                Bayar {formatIDR(total)}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
