"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";

export function CTA() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <section className="px-6 pb-24 lg:px-8 lg:pb-32">
      <motion.div
        ref={ref}
        className="surface-panel-strong relative mx-auto max-w-4xl overflow-hidden rounded-[32px] p-10 text-center sm:p-14"
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-[#d9a15d]/28 blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <h2 className="relative text-2xl font-semibold text-[#2f241d] sm:text-3xl">
          Ready to audit your store?
        </h2>
        <p className="relative mt-4 text-[#6f5b4d]">
          Free. No account required. Results in 30 seconds.
        </p>
        <motion.a
          href="#hero"
          className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-[#c46b4c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b96043]"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
        >
          Start Scan
          <ArrowRight className="h-4 w-4" />
        </motion.a>
      </motion.div>
    </section>
  );
}
