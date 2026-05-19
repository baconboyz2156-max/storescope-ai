"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const reportIssues = [
  {
    title: "No sticky Add to Cart on mobile",
    category: "Mobile UX",
    severity: "Critical",
    impact: "$1,200",
    color: "text-[#dc2626]",
    bg: "bg-[#fef2f2]",
  },
  {
    title: "Return policy buried in footer",
    category: "Trust",
    severity: "Moderate",
    impact: "$640",
    color: "text-[#c8700a]",
    bg: "bg-[#fffbeb]",
  },
  {
    title: "Weak product page headline copy",
    category: "Copywriting",
    severity: "Moderate",
    impact: "$480",
    color: "text-[#c8700a]",
    bg: "bg-[#fffbeb]",
  },
  {
    title: "Missing urgency signals on PDP",
    category: "Conversion",
    severity: "Minor",
    impact: "$220",
    color: "text-[#6b7280]",
    bg: "bg-[#f3f4f6]",
  },
];

const trustItems = [
  "Free to start",
  "No Shopify OAuth needed",
  "Results in 30 seconds",
  "AI-powered report",
];

type HeroProps = {
  onStartScan: (url: string) => void;
};

function ReportPreview() {
  return (
    <motion.div
      variants={item}
      className="mx-auto mt-12 w-full max-w-[680px] overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#fffdf9] shadow-[0_24px_60px_rgba(0,0,0,0.10),0_8px_24px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-between border-b border-black/[0.07] bg-[#efe9e1] px-4 py-3">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#fc5858]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#d4aa6e]" />
        </div>
        <span className="hidden font-mono text-xs text-[#9b9186] sm:block">
          storescope.ai - Analysis Report
        </span>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#a07840]" />
          <span className="text-[11px] font-semibold text-[#a07840]">
            Complete
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 border-b border-black/[0.06]">
        {[
          { label: "Overall score", value: "72 / 100", accent: true },
          { label: "Issues found", value: "11" },
          { label: "Revenue at risk", value: "$4,250 / mo" },
        ].map((metric) => (
          <div
            key={metric.label}
            className="border-r border-black/[0.06] px-3 py-3 last:border-r-0 sm:px-4"
          >
            <div className="text-[11px] text-[#9b9186]">{metric.label}</div>
            <div
              className={`mt-1 text-sm font-bold sm:text-base ${
                metric.accent ? "text-[#c2440e]" : "text-[#18181b]"
              }`}
            >
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_92px_86px] border-b border-black/[0.06] px-4 py-2 text-[11px] font-semibold text-[#9b9186] sm:grid-cols-[minmax(0,1fr)_120px_110px]">
        <div>Issue</div>
        <div className="text-center">Severity</div>
        <div className="text-right">Impact / mo</div>
      </div>
      <div>
        {reportIssues.map((issue) => (
          <div
            key={issue.title}
            className="grid grid-cols-[minmax(0,1fr)_92px_86px] items-center border-b border-black/[0.05] px-4 py-3 text-xs last:border-b-0 sm:grid-cols-[minmax(0,1fr)_120px_110px] sm:text-sm"
          >
            <div className="min-w-0">
              <div className="truncate font-semibold text-[#18181b]">
                {issue.title}
              </div>
              <div className="mt-0.5 text-[11px] text-[#a0a0a0]">
                {issue.category}
              </div>
            </div>
            <div className="text-center">
              <span
                className={`rounded-md px-2 py-1 text-[10px] font-semibold ${issue.bg} ${issue.color}`}
              >
                {issue.severity}
              </span>
            </div>
            <div className="text-right font-bold text-[#18181b]">
              {issue.impact}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function Hero({ onStartScan }: HeroProps) {
  const [url, setUrl] = useState("");
  const [focused, setFocused] = useState(false);

  const handleScan = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = url.trim();
    if (trimmed) onStartScan(trimmed);
  };

  return (
    <section
      id="hero"
      className="relative px-6 pb-16 pt-28 text-center lg:px-8 lg:pt-32"
    >
      <motion.div
        className="mx-auto w-full max-w-[900px]"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={item}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#c2440e]/20 bg-[linear-gradient(135deg,rgba(194,68,14,0.10),rgba(212,135,10,0.10))] px-4 py-1.5 text-sm font-semibold text-[#c2440e]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI-powered Shopify store analysis
        </motion.div>

        <motion.h1
          variants={item}
          className="mx-auto max-w-[760px] text-4xl font-extrabold leading-[1.06] text-[#18181b] sm:text-5xl lg:text-6xl"
        >
          Find and fix the revenue leaks{" "}
          <span className="bg-[linear-gradient(135deg,#c2440e,#d4870a)] bg-clip-text text-transparent">
            in your Shopify store
          </span>
        </motion.h1>

        <motion.p
          variants={item}
          className="mx-auto mt-5 max-w-[540px] text-base leading-7 text-[#71717a] sm:text-lg"
        >
          Paste your URL. Get a scored AI report with issues ranked by revenue
          impact and copy-ready fixes in 30 seconds.
        </motion.p>

        <motion.form
          variants={item}
          onSubmit={handleScan}
          className="mx-auto mt-9 flex w-full max-w-[500px] flex-col gap-2 sm:flex-row"
        >
          <div
            className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border bg-[#fffdf9] px-3.5 py-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition ${
              focused
                ? "border-[#c2440e] ring-4 ring-[#c2440e]/10"
                : "border-black/10"
            }`}
          >
            <Search className="h-4 w-4 shrink-0 text-[#a0a0a0]" />
            <input
              type="text"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="your-store.myshopify.com"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#18181b] placeholder:text-[#a0a0a0] focus:outline-none"
              required
            />
          </div>
          <Button type="submit" variant="accent" size="lg" className="shrink-0">
            Analyze
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.form>

        <motion.p variants={item} className="mt-3 text-xs text-[#9b9186]">
          Free · No account required · Results in 30 seconds
        </motion.p>

        <ReportPreview />

        <motion.div
          variants={item}
          className="mx-auto mt-9 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {trustItems.map((trustItem) => (
            <div
              key={trustItem}
              className="flex items-center gap-2 text-sm text-[#71717a]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#c2440e]" />
              {trustItem}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
