"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const stats = [
  {
    value: "Homepage",
    label: "Entry page coverage",
    suffix: "hero, messaging, and CTA clarity",
  },
  {
    value: "PDP",
    label: "Product page review",
    suffix: "trust, copy, and mobile buying flow",
  },
  {
    value: "Cart",
    label: "Checkout friction scan",
    suffix: "shipping surprises and drop-off cues",
  },
  {
    value: "Reports",
    label: "Saved workspace output",
    suffix: "overview, fixes, competitors, export",
  },
];

function AnimatedValue({
  value,
  inView,
}: {
  value: string;
  inView: boolean;
}) {
  return (
    <motion.span
      className="bg-gradient-to-b from-[#2f241d] to-[#886e58] bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-5xl lg:text-6xl"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {value}
    </motion.span>
  );
}

export function Stats() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="stats" className="relative px-6 py-24 lg:px-8">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          className="surface-panel-strong relative overflow-hidden rounded-[32px] p-8 sm:p-12 lg:p-16"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(213,162,100,0.16),_transparent_52%)]" />
          <motion.div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(198,107,79,0.12),_transparent_50%)]"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative">
            <p className="text-center text-sm font-medium uppercase tracking-widest text-[#b56649]">
              Scan coverage
            </p>
            <h2 className="mt-3 text-center text-2xl font-semibold text-[#2f241d] sm:text-3xl">
              What the StoreScope workspace actually reviews
            </h2>

            <motion.div
              className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8"
              initial="hidden"
              animate={isInView ? "show" : "hidden"}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.12 } },
              }}
            >
              {stats.map((stat) => (
                <motion.div
                  key={stat.label}
                  className="text-center"
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                >
                  <AnimatedValue value={stat.value} inView={isInView} />
                  <p className="mt-2 text-sm font-medium text-[#2f241d]">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#826d5d]">{stat.suffix}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              className="mt-12 flex flex-wrap items-center justify-center gap-3 border-t border-[#ebdcc8] pt-10"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ delay: 0.5 }}
            >
              {["Homepage", "Product pages", "Cart", "Mobile UX", "Trust"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#eadac4] bg-[rgba(255,255,255,0.56)] px-3 py-1 text-xs text-[#7b6758]"
                  >
                    {tag}
                  </span>
                )
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
