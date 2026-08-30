import { Coffee, Leaf, QrCode, Timer } from 'lucide-react';

const features = [
  {
    icon: QrCode,
    title: 'QR table ordering',
    desc: 'Scan once, order all day. No app download required.',
  },
  {
    icon: Coffee,
    title: 'In-house roast',
    desc: 'Small-batch beans roasted weekly for peak freshness.',
  },
  {
    icon: Timer,
    title: 'Live order tracking',
    desc: 'Know exactly when your plate leaves the pass.',
  },
  {
    icon: Leaf,
    title: 'Seasonal menu',
    desc: 'Rotating specials with local produce and fair trade.',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden bg-cream py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative">
          <div className="overflow-hidden rounded-3xl shadow-xl shadow-navy-950/10 ring-1 ring-navy-950/5">
            <img
              src="/images/about-coffee.jpg"
              alt="Freshly roasted coffee beans"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -right-2 max-w-[220px] rounded-2xl border border-white/80 bg-white p-4 shadow-lg sm:-right-4">
            <p className="font-display text-2xl font-semibold text-navy-950">12+</p>
            <p className="text-sm text-navy-600">
              years roasting specialty coffee in the heart of the city
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            About T.One
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">
            A roastery that feels like home
          </h2>
          <p className="mt-4 text-base leading-relaxed text-navy-700/80">
            T.One Coffee & Roastery blends slow craft with smart hospitality. Sit
            down, scan the QR on your table, and let us handle the rest — from
            pour-over precision to comfort food that arrives piping hot.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-navy-100/80 bg-white/70 p-4 transition-colors duration-200 hover:border-navy-200"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-navy-950">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-navy-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
