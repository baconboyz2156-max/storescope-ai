"use client";

import { motion } from "framer-motion";

type ScoreRingProps = {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
};

export function ScoreRing({
  score,
  size = 140,
  strokeWidth = 10,
  label = "Store Score",
}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const scoreColor =
    score >= 80
      ? "text-[#6f875e]"
      : score >= 60
        ? "text-[#b78345]"
        : "text-[#b35d47]";

  const strokeColor =
    score >= 80
      ? "#7c8866"
      : score >= 60
        ? "#d4a264"
        : "#c46b4c";

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(183, 154, 126, 0.28)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          />
        </svg>
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <span className={`text-4xl font-bold tabular-nums ${scoreColor}`}>
            {score}
          </span>
          <span className="text-xs text-[#8d7767]">/ 100</span>
        </motion.div>
      </div>
      <p className="mt-3 text-sm font-medium text-[#6f5b4d]">{label}</p>
    </div>
  );
}
