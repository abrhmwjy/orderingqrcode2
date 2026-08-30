import { CreditCard, QrCode, ShoppingBag, Soup } from 'lucide-react';
import { useCart } from '../lib/cart';

const steps = [
  {
    icon: QrCode,
    title: 'Scan QR meja',
    desc: 'Buka kamera, scan kode di meja — tanpa unduh aplikasi.',
    cta: 'scan' as const,
  },
  {
    icon: ShoppingBag,
    title: 'Pilih & checkout',
    desc: 'Keranjang, data tamu, dine-in atau takeaway.',
    cta: 'menu' as const,
  },
  {
    icon: CreditCard,
    title: 'Bayar Midtrans',
    desc: 'GoPay, QRIS, VA, kartu — kasir & dapur langsung notif.',
    cta: 'pay' as const,
  },
  {
    icon: Soup,
    title: 'Kitchen · Bar · Saji',
    desc: 'Ticket ke stasiun, kasir sajikan, Anda lacak live.',
    cta: 'track' as const,
  },
];

export default function HowItWorks() {
  const { setQrOpen, openCart, setTrackOpen, count } = useCart();

  const handle = (cta: (typeof steps)[number]['cta']) => {
    if (cta === 'scan') setQrOpen(true);
    if (cta === 'menu')
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
    if (cta === 'pay') openCart();
    if (cta === 'track') setTrackOpen(true);
  };

  return (
    <section id="how" className="relative overflow-hidden bg-white py-20 sm:py-24">
      <div className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-accent-soft/40 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            Alur efisien
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">
            Dari QR hingga bayar, 4 langkah
          </h2>
          <p className="mt-3 text-navy-700/75">
            Dirancang agar antrean hilang — scan, pesan, bayar aman lewat Midtrans,
            lalu pantau status dapur.
          </p>
        </div>

        <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-12 hidden h-px bg-gradient-to-r from-transparent via-navy-200 to-transparent lg:block" />
          {steps.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => handle(s.cta)}
              className="group relative rounded-3xl border border-navy-100 bg-cream p-6 text-left shadow-sm transition-all duration-250 hover:border-navy-200 hover:shadow-md"
            >
              <span className="absolute right-5 top-5 font-display text-3xl font-semibold text-navy-100">
                0{i + 1}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white shadow-md shadow-navy-900/15">
                <s.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-navy-950">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-600">{s.desc}</p>
              <span className="mt-4 inline-block text-xs font-bold uppercase tracking-wide text-accent opacity-80 transition-opacity group-hover:opacity-100">
                {s.cta === 'pay' && count > 0 ? 'Lanjut bayar →' : 'Coba →'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
