"use client";

import { motion } from "framer-motion";
import {
  FileText,
  MousePointerClick,
  Shield,
  Smartphone,
  Type,
} from "lucide-react";
import type { AiFixCard, FixCardType } from "@/lib/scan-types";

const typeConfig: Record<
  FixCardType,
  { icon: typeof Type; accent: string; bg: string }
> = {
  headline: {
    icon: Type,
    accent: "text-[#b56649]",
    bg: "from-[#edd4c8] to-[#fff8f2]",
  },
  cta: {
    icon: MousePointerClick,
    accent: "text-[#b78345]",
    bg: "from-[#f2dfbf] to-[#fff9f0]",
  },
  description: {
    icon: FileText,
    accent: "text-[#6f7d58]",
    bg: "from-[#dfe5cf] to-[#fbfdf6]",
  },
  trust: {
    icon: Shield,
    accent: "text-[#a27a3c]",
    bg: "from-[#f3e4ca] to-[#fffaf2]",
  },
  mobile: {
    icon: Smartphone,
    accent: "text-[#9f765f]",
    bg: "from-[#ead6cf] to-[#fff7f4]",
  },
};

type AiFixCardsProps = {
  fixes: AiFixCard[];
};

export function AiFixCards({ fixes }: AiFixCardsProps) {
  return (
    <motion.div
      className="mt-4 space-y-3 border-t border-[#ebdcc8] pt-4"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#b56649]">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b56649]" />
        AI-generated fixes
      </p>
      {fixes.map((fix, i) => {
        const config = typeConfig[fix.type];
        const Icon = config.icon;
        return (
          <motion.article
            key={fix.type}
            className={`overflow-hidden rounded-2xl border border-[#eadcc8] bg-gradient-to-br ${config.bg} p-4`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.35 }}
          >
            <div className="flex items-center gap-2">
              <Icon className={`h-4 w-4 ${config.accent}`} />
              <h4 className="text-xs font-semibold uppercase tracking-wide text-[#8a7566]">
                {fix.label}
              </h4>
            </div>
            {fix.before && (
              <div className="mt-3">
                <p className="text-[10px] font-medium uppercase text-[#9a8474]">
                  Before
                </p>
                <p className="mt-1 rounded-xl bg-[#f7ebe6] px-3 py-2 text-sm text-[#927868] line-through decoration-[#c67e64]/50">
                  {fix.before}
                </p>
              </div>
            )}
            <div className={fix.before ? "mt-2" : "mt-3"}>
              <p className="text-[10px] font-medium uppercase text-[#9a8474]">
                {fix.before ? "After" : "Suggestion"}
              </p>
              <p className="mt-1 rounded-xl border border-[#d9c9b3] bg-[rgba(255,255,255,0.62)] px-3 py-2 text-sm text-[#3f3028]">
                {fix.after}
              </p>
            </div>
            {fix.note && (
              <p className="mt-2 text-xs leading-relaxed text-[#7b6758]">
                {fix.note}
              </p>
            )}
          </motion.article>
        );
      })}
    </motion.div>
  );
}
