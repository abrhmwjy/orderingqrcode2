import { Check } from 'lucide-react';

const steps = [
  { id: 1, label: 'Keranjang' },
  { id: 2, label: 'Checkout' },
  { id: 3, label: 'Bayar' },
  { id: 4, label: 'Selesai' },
];

export default function FlowSteps({
  current,
  variant = 'light',
}: {
  current: 1 | 2 | 3 | 4;
  variant?: 'light' | 'dark';
}) {
  const dark = variant === 'dark';
  return (
    <div className="flex items-center gap-1 px-1">
      {steps.map((s, i) => {
        const done = s.id < current;
        const active = s.id === current;
        return (
          <div key={s.id} className="flex flex-1 items-center gap-1">
            <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                  done
                    ? 'bg-mint text-white'
                    : active
                      ? dark
                        ? 'bg-white text-navy-900 ring-4 ring-white/20'
                        : 'bg-navy-900 text-white ring-4 ring-navy-900/15'
                      : dark
                        ? 'bg-white/15 text-white/50'
                        : 'bg-navy-100 text-navy-400'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : s.id}
              </div>
              <span
                className={`truncate text-[10px] font-medium ${
                  active || done
                    ? dark
                      ? 'text-white'
                      : 'text-navy-900'
                    : dark
                      ? 'text-white/40'
                      : 'text-navy-400'
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`mb-4 h-0.5 flex-1 rounded-full ${
                  done ? 'bg-mint' : dark ? 'bg-white/15' : 'bg-navy-100'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
