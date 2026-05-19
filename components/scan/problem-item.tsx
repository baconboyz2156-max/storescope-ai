"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { getFixesForProblem } from "@/lib/fix-mock-data";
import { Button } from "@/components/ui/button";
import { AiFixCards } from "./ai-fix-cards";

type Problem = {
  rank: number;
  title: string;
  category: string;
  impact: string;
  detail: string;
};

type ProblemItemProps = {
  problem: Problem;
  index: number;
};

export function ProblemItem({ problem, index }: ProblemItemProps) {
  const [generating, setGenerating] = useState(false);
  const [fixesVisible, setFixesVisible] = useState(false);
  const fixes = getFixesForProblem(problem.rank);

  const handleGenerate = async () => {
    if (fixesVisible) {
      setFixesVisible(false);
      return;
    }
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1400 + Math.random() * 600));
    setGenerating(false);
    setFixesVisible(true);
  };

  return (
    <motion.li
      className="surface-panel rounded-[24px] p-4"
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 + index * 0.05 }}
    >
      <div className="flex gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f3e0d4] text-xs font-bold text-[#b56649]">
          {problem.rank}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-medium text-[#2f241d]">
                {problem.title}
              </h3>
              <span className="rounded-md bg-[rgba(255,255,255,0.72)] px-1.5 py-0.5 text-[10px] text-[#826d5d]">
                {problem.category}
              </span>
              <span
                className={`text-[10px] font-medium ${
                  problem.impact === "High"
                    ? "text-[#b35d47]"
                    : "text-[#a27a3c]"
                }`}
              >
                {problem.impact} impact
              </span>
            </div>
            <Button
              size="sm"
              variant={fixesVisible ? "secondary" : "accent"}
              className="shrink-0"
              onClick={handleGenerate}
              disabled={generating}
            >
              {generating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Generating…
                </>
              ) : fixesVisible ? (
                "Hide fixes"
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" />
                  Generate Fixes
                </>
              )}
            </Button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7b6758]">
            {problem.detail}
          </p>

          <AnimatePresence>
            {generating && (
              <motion.div
                className="mt-4 flex items-center gap-3 rounded-2xl border border-[#e4c9b4] bg-[#fff5ec] px-4 py-3"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
              >
                <Sparkles className="h-4 w-4 animate-pulse text-[#b56649]" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-[#9b5f48]">
                    AI is rewriting copy for this issue…
                  </p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#ecdcca]">
                    <motion.div
                      className="h-full rounded-full bg-[#c46b4c]"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.5, ease: "easeInOut" }}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {fixesVisible && !generating && <AiFixCards fixes={fixes} />}
          </AnimatePresence>
        </div>
      </div>
    </motion.li>
  );
}
