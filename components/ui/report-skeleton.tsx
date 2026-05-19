"use client";

import { motion } from "framer-motion";

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[#eadbc9] ${className ?? ""}`}
    />
  );
}

export function ReportSkeleton() {
  return (
    <motion.div
      className="dashboard-pad"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      aria-busy="true"
      aria-label="Loading report"
    >
      <div className="dashboard-inner space-y-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:justify-between">
          <div className="flex-1 space-y-3">
            <Bone className="h-4 w-32" />
            <Bone className="h-8 w-64 max-w-full" />
            <Bone className="h-4 w-48" />
          </div>
          <Bone className="mx-auto h-36 w-36 shrink-0 rounded-full sm:mx-0" />
        </div>
        <Bone className="h-48 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Bone className="h-72 rounded-2xl" />
          <Bone className="h-72 rounded-2xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Bone className="h-36 rounded-2xl" />
          <Bone className="h-36 rounded-2xl" />
          <Bone className="h-36 rounded-2xl" />
        </div>
      </div>
    </motion.div>
  );
}
