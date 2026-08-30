import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Send, X } from 'lucide-react';

export default function ChatButton() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [lastSent, setLastSent] = useState<string | null>(null);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-[min(100vw-2.5rem,20rem)] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-navy-950/10"
          >
            <div className="flex items-center justify-between bg-navy-900 px-4 py-3 text-white">
              <div>
                <p className="text-sm font-semibold">T.One Concierge</p>
                <p className="text-[11px] text-white/60">Usually replies in minutes</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 bg-cream p-4 text-sm">
              <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-white px-3 py-2 text-navy-800 shadow-sm ring-1 ring-navy-100">
                Hi! Need help with your order or dietary notes? We&apos;re here.
              </div>
              {lastSent && (
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-navy-900 px-3 py-2 text-white">
                  {lastSent}
                </div>
              )}
            </div>
            <form
              className="flex gap-2 border-t border-navy-100 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!msg.trim()) return;
                setLastSent(msg.trim());
                setMsg('');
                setTimeout(() => {
                  setLastSent(null);
                  setOpen(false);
                }, 1800);
              }}
            >
              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Type a message…"
                className="flex-1 rounded-full border border-navy-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-navy-900/20"
              />
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-white"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex h-14 w-14 items-center justify-center rounded-full bg-mint text-white shadow-lg shadow-mint/25 transition-shadow duration-200 hover:shadow-xl ${
          open ? '' : 'pulse-chat'
        }`}
        aria-label="Open chat"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
