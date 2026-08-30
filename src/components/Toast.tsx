import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useCart } from '../lib/cart';

export default function Toast() {
  const { toast } = useCart();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[200] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-navy-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl shadow-navy-950/30"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
