"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Gauge,
  ShieldCheck,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Gauge,
    title: "Conversion analysis",
    description:
      "Identify exactly where shoppers drop off and get revenue-ranked fixes for every stage of your funnel.",
    gradient: "from-[#d59075]/30 to-[#fff4ea]",
    iconColor: "text-[#b56649]",
  },
  {
    icon: ShieldCheck,
    title: "Trust & credibility",
    description:
      "Evaluate reviews, return policies, and social proof placement against proven conversion patterns.",
    gradient: "from-[#e6c18b]/28 to-[#fff6eb]",
    iconColor: "text-[#b78345]",
  },
  {
    icon: Zap,
    title: "UX & performance",
    description:
      "Surface mobile layout issues, slow-loading assets, and missing action points that cost high-intent buyers.",
    gradient: "from-[#cfd5b1]/30 to-[#f8fbf1]",
    iconColor: "text-[#f97316]",
  },
];

export function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="features" className="relative px-6 py-24 lg:px-8 lg:py-32">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-medium uppercase tracking-widest text-[#b56649]">
            Features
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#2f241d] sm:text-4xl">
            What StoreScope finds
          </h2>
          <p className="mt-4 text-lg text-[#6f5b4d]">
            One scan surfaces issues across every layer of your storefront.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.article
              key={feature.title}
              className="surface-panel group relative overflow-hidden rounded-[20px] p-7 transition-colors hover:border-[#d9c6af] hover:bg-[rgba(255,252,247,0.92)]"
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.5,
                delay: i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4 }}
            >
              <div
                className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${feature.gradient} p-3 ring-1 ring-[#eadcc7]`}
              >
                <feature.icon
                  className={`h-5 w-5 ${feature.iconColor}`}
                  strokeWidth={1.75}
                />
              </div>
              <h3 className="text-lg font-semibold text-[#2f241d]">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6f5b4d]">
                {feature.description}
              </p>
              <motion.div
                className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br from-[#e9ceb1]/40 to-transparent opacity-0 blur-2xl transition-opacity group-hover:opacity-100"
                layoutId={`glow-${i}`}
              />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
