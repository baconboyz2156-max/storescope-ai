"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SCAN_STEPS } from "@/lib/scan-mock-data";

type ScanningOverlayProps = {
  storeUrl: string;
  displayUrl: string;
  onComplete: () => void;
  durationMs: number;
};

export function ScanningOverlay({
  storeUrl,
  displayUrl,
  onComplete,
  durationMs,
}: ScanningOverlayProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const stepDuration = durationMs / SCAN_STEPS.length;
    const timers: ReturnType<typeof setTimeout>[] = [];

    SCAN_STEPS.forEach((_, index) => {
      timers.push(
        setTimeout(() => {
          setActiveStep(index + 1);
          setProgress(((index + 1) / SCAN_STEPS.length) * 100);
        }, stepDuration * (index + 1))
      );
    });

    timers.push(
      setTimeout(() => onCompleteRef.current(), durationMs + 400)
    );

    return () => timers.forEach(clearTimeout);
  }, [durationMs]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(69,48,35,0.24)] px-6 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d59a7f]/28 blur-[100px]"
          animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.32, 0.2] }}
          transition={{ duration: 4.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e7c9b6]"
          animate={{ scale: [1, 1.45], opacity: [0.28, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeOut" }}
        />
      </div>

      <motion.div
        className="surface-panel-strong relative w-full max-w-lg rounded-[32px] p-8 sm:p-10"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-8">
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-[#c46b4c] to-[#d7a05a] opacity-25 blur-md"
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              style={{ inset: -4 }}
            />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#ebdcc8] bg-[rgba(255,255,255,0.75)]">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <BrandLogo className="h-12 w-12 rounded-2xl" />
              </motion.div>
            </div>
          </div>

          <p className="text-sm font-medium text-[#b56649]">AI scan in progress</p>
          <h2 className="mt-2 text-xl font-semibold text-[#2f241d] sm:text-2xl">
            Analyzing {displayUrl}
          </h2>
          <p className="mt-2 text-sm text-[#7b6758]">
            Reviewing storefront structure, trust cues, purchase flow, and
            mobile friction for {storeUrl}.
          </p>

          <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-[#eadcc8]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#c46b4c] via-[#d7a05a] to-[#7c8866]"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
          <p className="mt-2 text-xs text-[#8b7767]">
            {Math.round(progress)}% complete
          </p>
        </div>

        <ul className="mt-10 space-y-3">
          {SCAN_STEPS.map((step, index) => {
            const isComplete = activeStep > index;
            const isCurrent = activeStep === index;

            return (
              <motion.li
                key={step}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                  isCurrent
                    ? "border-[#d7b89f] bg-[#fff5ec]"
                    : isComplete
                      ? "border-[#d9e3cf] bg-[#f8fbf3]"
                      : "border-[#eadcc8] bg-[rgba(255,255,255,0.42)]"
                }`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isComplete
                      ? "bg-[#e4eddc] text-[#6f875e]"
                      : isCurrent
                        ? "bg-[#f3e0d4] text-[#b56649]"
                        : "bg-[rgba(255,255,255,0.64)] text-[#9a8474]"
                  }`}
                >
                  <AnimatePresence mode="wait">
                    {isComplete ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </motion.div>
                    ) : isCurrent ? (
                      <motion.div
                        key="loader"
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      >
                        <Loader2 className="h-3.5 w-3.5" />
                      </motion.div>
                    ) : (
                      <motion.span
                        key="dot"
                        className="h-1.5 w-1.5 rounded-full bg-zinc-600"
                      />
                    )}
                  </AnimatePresence>
                </div>
                <span
                  className={`text-sm ${
                    isComplete
                      ? "text-[#4f3d31]"
                      : isCurrent
                        ? "font-medium text-[#2f241d]"
                        : "text-[#8b7767]"
                  }`}
                >
                  {step}
                </span>
              </motion.li>
            );
          })}
        </ul>
      </motion.div>
    </motion.div>
  );
}
