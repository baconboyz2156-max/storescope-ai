"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { BarChart3, ScanSearch, Wand2 } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Paste your store URL",
    description:
      "No login or Shopify permissions needed. Any public store URL works.",
    icon: ScanSearch,
    accent: "text-[#b56649]",
    badge: "bg-[#f3e0d4]",
  },
  {
    step: "02",
    title: "AI scans your store",
    description:
      "StoreScope reads pages, headlines, CTAs, product copy, and trust signals in real time.",
    icon: BarChart3,
    accent: "text-[#b78345]",
    badge: "bg-[#f4e5cf]",
  },
  {
    step: "03",
    title: "Get actionable fixes",
    description:
      "A scored report with revenue impact estimates and paste-ready copy for every issue.",
    icon: Wand2,
    accent: "text-[#6f875e]",
    badge: "bg-[#e4eddc]",
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="how-it-works" className="relative px-6 py-20 lg:px-8 lg:py-28">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-medium uppercase tracking-widest text-[#b56649]">
            How it works
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-[#18181b] sm:text-4xl">
            From URL to report in 30 seconds
          </h2>
          <p className="mt-4 text-lg text-[#6f5b4d]">
            No setup. No Shopify OAuth. Just paste your URL.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-4 lg:grid-cols-3 lg:gap-5">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.article
                key={step.step}
                className="surface-panel group rounded-[28px] p-6"
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  delay: index * 0.08,
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${step.badge}`}
                  >
                    <Icon className={`h-5 w-5 ${step.accent}`} />
                  </div>
                  <span className="text-xs font-semibold tracking-[0.24em] text-[#9a8474]">
                    {step.step}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-[#2f241d]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#6f5b4d]">
                  {step.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
