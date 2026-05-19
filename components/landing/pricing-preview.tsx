"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Check, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    name: "Free",
    price: "$0",
    detail: "For trying your first audits",
    accent: "border-[#e5d4c0]",
    features: [
      "3 store scans per month",
      "Basic AI issue report",
      "Mobile UX score",
      "Trust signal analysis",
      "7-day scan history",
    ],
    locked: ["Full competitor intelligence", "AI auto-fix copy"],
  },
  {
    name: "Pro",
    price: "$49",
    detail: "For operators who scan often",
    accent: "border-[#d7b79f]",
    featured: true,
    features: [
      "Unlimited store scans",
      "Full AI analysis reports",
      "Competitor intelligence for 4 stores",
      "AI auto-fix copy for each issue",
      "Unlimited scan history",
      "Weekly email digest",
      "CSV export",
      "Priority support",
    ],
    locked: [],
  },
  {
    name: "Agency",
    price: "$149",
    detail: "For teams managing multiple storefronts",
    accent: "border-[#d9c6af]",
    features: [
      "Everything in Pro",
      "Multi-store dashboard for 25 stores",
      "5 team seats",
      "White-label PDF exports",
      "Unlimited competitor intelligence",
      "API access",
      "Dedicated account manager",
    ],
    locked: [],
  },
];

export function PricingPreview() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section id="pricing" className="relative px-6 py-20 lg:px-8 lg:py-28">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.div
          className="mx-auto max-w-2xl text-center"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-sm font-medium uppercase tracking-widest text-[#b56649]">
            Pricing
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#2f241d] sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-lg text-[#6f5b4d]">
            Start free. Upgrade when you need unlimited scans, deeper
            competitor intelligence, and team-ready reporting.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <motion.article
              key={plan.name}
              className={`surface-panel relative rounded-[24px] p-6 ${plan.featured ? "ring-1 ring-[#cf7c59]/20" : ""}`}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                delay: index * 0.08,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {plan.featured ? (
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c46b4c] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                  Most popular
                </div>
              ) : null}

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-[#2f241d]">
                    {plan.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#7b6758]">{plan.detail}</p>
                </div>
                <div className="rounded-full bg-[rgba(255,255,255,0.7)] px-3 py-1 text-sm font-semibold text-[#b56649] ring-1 ring-[#eadcc8]">
                  {plan.price}
                  <span className="text-xs text-[#8b7767]">/mo</span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-start gap-3 rounded-2xl bg-[rgba(255,255,255,0.56)] px-4 py-3"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6f875e]" />
                    <span className="text-sm text-[#4f3d31]">{feature}</span>
                  </div>
                ))}

                {plan.locked.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-start gap-3 rounded-2xl bg-[#f7efe5] px-4 py-3"
                  >
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#a27f64]" />
                    <span className="text-sm text-[#7b6758]">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                variant={plan.featured ? "accent" : "secondary"}
                fullWidth
                className="mt-6"
              >
                <Sparkles className="h-4 w-4" />
                {plan.name === "Free" ? "Start for free" : `Upgrade to ${plan.name}`}
              </Button>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
