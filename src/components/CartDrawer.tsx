import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatIDR } from '../lib/data';
import { useCart } from '../lib/cart';
import FlowSteps from './FlowSteps';

export default function CartDrawer() {
  const {
    flow,
    closeFlow,
    lines,
    updateQty,
    removeItem,
    updateLineNote,
    subtotal,
    serviceFee,
    tax,
    total,
    etaMinutes,
    tableCode,
    setQrOpen,
    orderType,
    setOrderType,
    goCheckout,
  } = useCart();

  const open = flow === 'cart';
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);
  const [noteOpen, setNoteOpen] = useState<Record<string, boolean>>({});

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-navy-950/50 backdrop-blur-[6px]"
            onClick={closeFlow}
          />

          <motion.div
            role="dialog"
            aria-modal
            aria-label="Keranjang pesanan"
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ type: 'tween', duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[90] flex items-stretch justify-center p-0 sm:items-center sm:p-4 md:p-6"
          >
            {/* Wide cart shell — matches reference modal */}
            <div className="flex h-full w-full max-w-[1080px] flex-col overflow-hidden bg-white shadow-2xl sm:h-[min(880px,calc(100dvh-2rem))] sm:rounded-[1.5rem] sm:ring-1 sm:ring-navy-950/8">
              {/* Header */}
              <header className="shrink-0 border-b border-navy-100/80 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-white shadow-md shadow-navy-900/20">
                      <ShoppingBag className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-semibold tracking-tight text-navy-950 sm:text-[1.35rem]">
                        Keranjang
                      </h2>
                      <p className="mt-0.5 text-sm text-navy-500">
                        {lines.length
                          ? `${itemCount} item dipilih · ETA ~${etaMinutes} mnt`
                          : 'Belum ada item'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeFlow}
                    className="rounded-full p-2 text-navy-400 transition hover:bg-navy-50 hover:text-navy-700"
                    aria-label="Tutup"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-3 max-w-md">
                  <FlowSteps current={1} />
                </div>
              </header>

              <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
                {/* ─── LEFT: item cards ─── */}
                <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#f7f6f3]">
                  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-navy-100/60 bg-white/70 px-4 py-3 backdrop-blur-sm sm:px-5">
                    <div>
                      <p className="text-sm font-semibold text-navy-900">
                        Menu yang dipilih
                      </p>
                      <p className="text-xs text-navy-500">
                        Ubah jumlah atau tambah catatan
                      </p>
                    </div>
                    {lines.length > 0 && (
                      <a
                        href="#menu"
                        onClick={closeFlow}
                        className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-navy-800"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                        Tambah menu
                      </a>
                    )}
                  </div>

                  {/* Order type strip */}
                  <div className="shrink-0 space-y-2 border-b border-navy-100/50 px-4 py-3 sm:px-5">
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          {
                            id: 'dine-in' as const,
                            label: 'Makan di tempat',
                            hint: 'Antar ke meja',
                          },
                          {
                            id: 'takeaway' as const,
                            label: 'Bawa pulang',
                            hint: 'Siap diambil',
                          },
                        ] as const
                      ).map((opt) => {
                        const on = orderType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setOrderType(opt.id)}
                            className={`rounded-2xl px-3 py-2.5 text-left transition ${
                              on
                                ? 'bg-navy-900 text-white shadow-md shadow-navy-900/15'
                                : 'bg-white text-navy-800 ring-1 ring-navy-100 hover:ring-navy-200'
                            }`}
                          >
                            <p className="text-[13px] font-semibold leading-tight">
                              {opt.label}
                            </p>
                            <p
                              className={`mt-0.5 text-[11px] ${
                                on ? 'text-white/65' : 'text-navy-500'
                              }`}
                            >
                              {opt.hint}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                    {orderType === 'dine-in' && (
                      <button
                        type="button"
                        onClick={() => {
                          closeFlow();
                          setQrOpen(true);
                        }}
                        className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ring-1 transition ${
                          tableCode
                            ? 'bg-emerald-50 ring-emerald-200/80'
                            : 'bg-white ring-dashed ring-navy-200 hover:ring-navy-300'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            tableCode
                              ? 'bg-mint text-white'
                              : 'bg-navy-900 text-white'
                          }`}
                        >
                          <QrCode className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-navy-900">
                            {tableCode
                              ? `Meja ${tableCode}`
                              : 'Tautkan QR meja'}
                          </p>
                          <p className="truncate text-[11px] text-navy-500">
                            {tableCode
                              ? 'Pesanan diantar ke meja ini'
                              : 'Scan QR di meja agar dapur tahu tujuan'}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-navy-700">
                          {tableCode ? 'Ganti' : 'Scan'}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4 sm:py-4">
                    {lines.length === 0 ? (
                      <EmptyCart onBrowse={closeFlow} />
                    ) : (
                      <ul className="mx-auto flex max-w-2xl flex-col gap-3">
                        {lines.map((line) => {
                          const notesVisible =
                            noteOpen[line.item.id] || Boolean(line.note?.trim());
                          return (
                            <li
                              key={line.item.id}
                              className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(15,18,41,0.04)] ring-1 ring-navy-950/[0.04]"
                            >
                              <div className="flex gap-3 p-3 sm:gap-4 sm:p-3.5">
                                {/* Thumb */}
                                <div className="relative shrink-0">
                                  <img
                                    src={line.item.image}
                                    alt=""
                                    className="h-[88px] w-[88px] rounded-xl object-cover sm:h-[100px] sm:w-[100px]"
                                  />
                                </div>

                                {/* Content */}
                                <div className="flex min-w-0 flex-1 flex-col">
                                  <div className="flex items-start gap-2">
                                    <div className="min-w-0 flex-1">
                                      <h3 className="truncate text-[15px] font-semibold leading-snug text-navy-950 sm:text-base">
                                        {line.item.name}
                                      </h3>
                                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-navy-500 sm:text-[13px]">
                                        {line.item.description}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(line.item.id)}
                                      className="shrink-0 rounded-lg p-1.5 text-navy-300 transition hover:bg-rose-50 hover:text-rose-500"
                                      aria-label={`Hapus ${line.item.name}`}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>

                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-600">
                                      <Clock className="h-3 w-3" />
                                      {line.item.prepMinutes} mnt
                                    </span>
                                    <span className="text-[12px] font-semibold tabular-nums text-navy-800">
                                      {formatIDR(line.item.price)}
                                      <span className="font-normal text-navy-400">
                                        {' '}
                                        / porsi
                                      </span>
                                    </span>
                                  </div>

                                  {/* Qty + line total */}
                                  <div className="mt-auto flex items-center justify-between gap-3 pt-2.5">
                                    <div className="inline-flex items-center rounded-full bg-navy-50 p-0.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateQty(line.item.id, line.qty - 1)
                                        }
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-navy-700 shadow-sm ring-1 ring-navy-100/80 transition hover:bg-navy-50"
                                        aria-label="Kurangi"
                                      >
                                        <Minus className="h-3.5 w-3.5" />
                                      </button>
                                      <span className="min-w-[1.75rem] text-center text-sm font-bold tabular-nums text-navy-950">
                                        {line.qty}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateQty(line.item.id, line.qty + 1)
                                        }
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-navy-700 shadow-sm ring-1 ring-navy-100/80 transition hover:bg-navy-50"
                                        aria-label="Tambah"
                                      >
                                        <Plus className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">
                                        Subtotal
                                      </p>
                                      <p className="text-[15px] font-bold tabular-nums text-navy-950">
                                        {formatIDR(line.item.price * line.qty)}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Note row */}
                              <div className="border-t border-navy-50 px-3 py-2 sm:px-3.5">
                                {notesVisible ? (
                                  <input
                                    value={line.note ?? ''}
                                    onChange={(e) =>
                                      updateLineNote(line.item.id, e.target.value)
                                    }
                                    placeholder="Catatan (opsional) — kurang manis, no onion…"
                                    className="w-full rounded-xl border border-navy-100 bg-[#fafaf8] px-3 py-2 text-xs text-navy-800 outline-none placeholder:text-navy-400 focus:border-navy-300 focus:bg-white focus:ring-2 focus:ring-navy-900/8"
                                    autoFocus={!line.note}
                                  />
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setNoteOpen((p) => ({
                                        ...p,
                                        [line.item.id]: true,
                                      }))
                                    }
                                    className="text-[11px] font-medium text-navy-500 transition hover:text-navy-800"
                                  >
                                    + Tambah catatan
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </section>

                {/* ─── RIGHT: summary rail ─── */}
                <aside className="flex max-h-[46%] w-full shrink-0 flex-col border-t border-navy-100 bg-white lg:max-h-none lg:w-[320px] lg:border-l lg:border-t-0 xl:w-[340px]">
                  {lines.length > 0 && (
                    <div className="hidden min-h-0 flex-1 flex-col lg:flex">
                      <p className="shrink-0 px-5 pb-2 pt-4 text-[11px] font-semibold uppercase tracking-wider text-navy-400">
                        Ringkasan
                      </p>
                      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-2">
                        {lines.map((l) => (
                          <li
                            key={`sum-${l.item.id}`}
                            className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-navy-50/80"
                          >
                            <img
                              src={l.item.image}
                              alt=""
                              className="h-10 w-10 rounded-lg object-cover ring-1 ring-navy-100"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-medium text-navy-900">
                                <span className="tabular-nums text-navy-500">
                                  {l.qty}×
                                </span>{' '}
                                {l.item.name}
                              </p>
                            </div>
                            <span className="shrink-0 text-[12px] font-semibold tabular-nums text-navy-700">
                              {formatIDR(l.item.price * l.qty)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {lines.length > 0 ? (
                    <div className="mt-auto border-t border-navy-100 px-4 py-4 sm:px-5">
                      <dl className="space-y-2 text-sm">
                        <div className="flex justify-between text-navy-500">
                          <dt>Subtotal ({itemCount} item)</dt>
                          <dd className="tabular-nums text-navy-700">
                            {formatIDR(subtotal)}
                          </dd>
                        </div>
                        <div className="flex justify-between text-navy-500">
                          <dt>Service 5%</dt>
                          <dd className="tabular-nums text-navy-700">
                            {formatIDR(serviceFee)}
                          </dd>
                        </div>
                        <div className="flex justify-between text-navy-500">
                          <dt>PB1 10%</dt>
                          <dd className="tabular-nums text-navy-700">
                            {formatIDR(tax)}
                          </dd>
                        </div>
                        <div className="flex items-end justify-between border-t border-navy-100 pt-3">
                          <dt className="text-base font-semibold text-navy-900">
                            Total
                          </dt>
                          <dd className="font-display text-[1.35rem] font-semibold tabular-nums leading-none text-navy-950">
                            {formatIDR(total)}
                          </dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        onClick={goCheckout}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 py-3.5 text-sm font-semibold text-white shadow-lg shadow-navy-900/20 transition hover:bg-navy-800 active:scale-[0.99]"
                      >
                        Lanjut checkout
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <p className="mt-2 text-center text-[10px] text-navy-400">
                        Pembayaran aman via Midtrans Snap
                      </p>
                    </div>
                  ) : (
                    <div className="hidden flex-1 items-center justify-center p-6 text-center lg:flex">
                      <p className="text-sm text-navy-400">
                        Item akan muncul di sini
                      </p>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function EmptyCart({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="flex h-full min-h-[240px] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-navy-100">
        <ShoppingBag className="h-7 w-7 text-navy-400" />
      </div>
      <p className="font-display text-lg font-semibold text-navy-900">
        Keranjang kosong
      </p>
      <p className="mt-1 max-w-xs text-sm text-navy-500">
        Pilih menu favorit, lalu kembali ke sini untuk checkout.
      </p>
      <a
        href="#menu"
        onClick={onBrowse}
        className="mt-5 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white"
      >
        Jelajahi menu
      </a>
    </div>
  );
}
