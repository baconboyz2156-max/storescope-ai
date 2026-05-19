"use client";

import { motion } from "framer-motion";

export function GradientBackground() {
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#fffaf4_0%,#faf6f0_44%,#efe4d5_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(194,68,14,0.09),transparent_35%,rgba(212,135,10,0.08)_68%,transparent)]" />
      <div className="absolute inset-0 grid-pattern opacity-45" />
      <motion.div
        className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,rgba(255,253,249,0.92),rgba(255,253,249,0))]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />
    </motion.div>
  );
}
