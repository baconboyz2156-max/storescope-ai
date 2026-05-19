"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";

type ToastProps = {
  message: string | null;
  onDismiss: () => void;
};

export function Toast({ message, onDismiss }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[200] flex max-w-sm items-start gap-3 rounded-2xl border border-[#d7c3a8] bg-[rgba(255,250,244,0.96)] px-4 py-3 shadow-[0_24px_48px_-30px_rgba(128,86,55,0.38)] backdrop-blur-xl"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#6f875e]" />
          <p className="flex-1 text-sm text-[#3e3028]">{message}</p>
          <button
            type="button"
            onClick={onDismiss}
            className="shrink-0 text-[#8d7767] transition hover:text-[#2f241d]"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
