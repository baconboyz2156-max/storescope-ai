"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

type ScoreCardProps = {
  label: string;
  score: number;
  icon: LucideIcon;
  description: string;
  delay?: number;
};

export function ScoreCard({
  label,
  score,
  icon: Icon,
  description,
  delay = 0,
}: ScoreCardProps) {
  const barColor =
    score >= 80
      ? "from-[#7c8866] to-[#8e9a75]"
      : score >= 60
        ? "from-[#d4a264] to-[#dfb176]"
        : "from-[#c46b4c] to-[#d58764]";

  return (
    <motion.div
      className="surface-panel rounded-[26px] p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(255,255,255,0.68)] ring-1 ring-[#ebdcc8]">
          <Icon className="h-5 w-5 text-[#b56a4d]" />
        </div>
        <span className="text-2xl font-semibold tabular-nums text-[#2f241d]">
          {score}
          <span className="text-sm font-normal text-[#8a7464]">/100</span>
        </span>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#2f241d]">{label}</h3>
      <p className="mt-1 text-xs leading-relaxed text-[#7b6758]">{description}</p>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#eadcc8]">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ delay: delay + 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  );
}
