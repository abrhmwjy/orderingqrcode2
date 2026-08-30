import { Star, Quote } from 'lucide-react';
import { reviews } from '../lib/data';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="bg-navy-900 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-amber-300/90">
            Guest love
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Stories from our tables
          </h2>
          <p className="mx-auto mt-3 max-w-md text-navy-100/70">
            Real feedback from guests who ordered with a quick QR scan.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <blockquote
              key={r.id}
              className="relative flex flex-col rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur-sm"
            >
              <Quote className="absolute right-5 top-5 h-8 w-8 text-white/10" />
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star
                    key={si}
                    className={`h-4 w-4 ${
                      si < r.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-white/20'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-4 flex-1 text-[15px] leading-relaxed text-navy-50/90">
                &ldquo;{r.text}&rdquo;
              </p>
              <footer className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-navy-900">
                  {r.avatar}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{r.name}</p>
                  <p className="text-xs text-navy-100/50">{r.role}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
