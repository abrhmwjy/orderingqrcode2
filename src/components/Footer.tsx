import { Instagram, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-navy-100 bg-navy-950 text-navy-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-navy-900 font-display text-lg font-bold">
              T1
            </span>
            <span className="font-display text-lg font-semibold text-white">
              T.One Coffee
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-100/60">
            Specialty coffee & comfort plates. Order via table QR and skip the
            queue — brewed with care, served warm.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/90">
            Visit
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-navy-100/65">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              Jl. Melawai Raya No. 18, Jakarta Selatan
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" />
              +62 21 5550 2211
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" />
              hello@tonecoffee.id
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/90">
            Hours
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-navy-100/65">
            <li className="flex justify-between gap-4">
              <span>Mon – Fri</span>
              <span className="text-white/80">07:00 – 22:00</span>
            </li>
            <li className="flex justify-between gap-4">
              <span>Sat – Sun</span>
              <span className="text-white/80">08:00 – 23:00</span>
            </li>
          </ul>
          <a
            href="#"
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition hover:text-white"
          >
            <Instagram className="h-4 w-4" />
            @tonecoffee
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-navy-100/40">
        © {new Date().getFullYear()} T.One Coffee & Roastery. All rights reserved.
      </div>
    </footer>
  );
}
