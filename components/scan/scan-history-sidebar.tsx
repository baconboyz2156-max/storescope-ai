"use client";

import { motion } from "framer-motion";
import {
  Clock,
  Download,
  History,
  Loader2,
  Plus,
  ScanLine,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/cn";
import type {
  DashboardSection,
  ScanRecord,
  ScanStatus,
} from "@/lib/scan-types";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useScan } from "./scan-provider";

function formatRelativeDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

const statusStyles: Record<ScanStatus, string> = {
  complete: "bg-[#e4eddc] text-[#6f875e] ring-[#cad8bf]",
  in_progress: "bg-[#f4dfd3] text-[#b56649] ring-[#e5c4b6]",
  archived: "bg-[#efe3d6] text-[#8a7464] ring-[#e2d0bc]",
};

function scoreColor(score: number): string {
  if (score >= 80) return "text-[#6f875e]";
  if (score >= 65) return "text-[#b78345]";
  return "text-[#b35d47]";
}

function scoreRingBg(score: number): string {
  if (score >= 80) return "from-[#dfe5cf] to-[#f6f9f0]";
  if (score >= 65) return "from-[#f2dfbf] to-[#fff9f1]";
  return "from-[#edd4c8] to-[#fff8f2]";
}

type ScanHistorySidebarProps = {
  onNewScan: () => void;
  onNavigate?: () => void;
};

const sectionOptions: Array<{
  id: DashboardSection;
  label: string;
  detail: string;
}> = [
  {
    id: "overview",
    label: "Report overview",
    detail: "Scores, revenue leaks, and issue summary",
  },
  {
    id: "fixes",
    label: "AI auto-fix",
    detail: "Page-specific copy and UX recommendations",
  },
  {
    id: "competitors",
    label: "Competitor intel",
    detail: "Positioning gaps and benchmark opportunities",
  },
  {
    id: "reports",
    label: "Saved reports",
    detail: "History, export actions, and re-open flows",
  },
  {
    id: "settings",
    label: "Settings",
    detail: "Notifications, roadmap, and plan controls",
  },
];

function ScanHistoryItem({
  scan,
  isActive,
  onSelect,
}: {
  scan: ScanRecord;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      className={cn(
        "group relative w-full overflow-hidden rounded-xl border p-3 text-left transition-colors",
        isActive
          ? "border-[#d6b59e] bg-[#fff7ef] shadow-[inset_3px_0_0_0_rgba(196,107,79,0.82)]"
          : "border-[#eadcc8] bg-[rgba(255,255,255,0.56)] hover:border-[#d9c6af] hover:bg-[#fffaf4]"
      )}
      whileTap={{ scale: 0.99 }}
      aria-current={isActive ? "true" : undefined}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-gradient-to-br ring-1 ring-[#ebdcc8]",
            scoreRingBg(scan.score)
          )}
        >
          <span
            className={cn("text-sm font-bold tabular-nums leading-none", scoreColor(scan.score))}
          >
            {scan.score}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-[#2f241d]">
            {scan.displayUrl}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="flex items-center gap-1 text-[11px] text-[#826d5d]">
              <Clock className="h-3 w-3 shrink-0" />
              {formatRelativeDate(scan.scannedAt)}
            </span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-medium capitalize ring-1",
                statusStyles[scan.status]
              )}
            >
              {scan.status === "in_progress" ? "scanning" : scan.status}
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

export function ScanHistorySidebar({
  onNewScan,
  onNavigate,
}: ScanHistorySidebarProps) {
  const {
    history,
    activeScanId,
    activeScan,
    currentSection,
    selectScan,
    setCurrentSection,
    downloadReport,
    isDownloading,
  } = useScan();

  return (
    <aside className="surface-panel flex h-full flex-col overflow-hidden rounded-none lg:rounded-[30px]">
      <div className="shrink-0 border-b border-[#ebdcc8] p-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-10 w-10" />
          <div>
            <p className="text-sm font-semibold text-[#2f241d]">StoreScope</p>
            <p className="text-[11px] text-[#826d5d]">Scan workspace</p>
          </div>
        </div>

        <Button
          variant="primary"
          fullWidth
          className="mt-4"
          onClick={onNewScan}
        >
          <Plus className="h-4 w-4" />
          Scan a store
        </Button>

        <Button
          variant="secondary"
          fullWidth
          className="mt-2"
          onClick={() => downloadReport()}
          disabled={!activeScan || isDownloading}
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {isDownloading ? "Preparing…" : "Download Report"}
        </Button>

        <div className="mt-5 space-y-2">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9a8474]">
            Workspace
          </div>
          {sectionOptions.map((section) => {
            const active = currentSection === section.id;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => {
                  setCurrentSection(section.id);
                  onNavigate?.();
                }}
                className={cn(
                  "w-full rounded-xl border px-3 py-3 text-left transition-colors",
                  active
                    ? "border-[#d6b59e] bg-[#fff7ef]"
                    : "border-[#eadcc8] bg-[rgba(255,255,255,0.5)] hover:border-[#d9c6af] hover:bg-[#fffaf4]"
                )}
              >
                <div className="text-sm font-medium text-[#2f241d]">
                  {section.label}
                </div>
                <div className="mt-1 text-xs leading-relaxed text-[#7b6758]">
                  {section.detail}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#826d5d]">
          <History className="h-3.5 w-3.5" />
          Recent scans
          <span className="ml-auto rounded-md bg-[rgba(255,255,255,0.62)] px-1.5 py-0.5 text-[10px] tabular-nums text-[#826d5d]">
            {history.length}
          </span>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={ScanLine}
            title="No scans yet"
            description="Run your first store scan to see AI conversion insights and saved reports here."
            action={{
              label: "Start a scan",
              onClick: onNewScan,
              variant: "accent",
            }}
          />
        ) : (
          <div className="space-y-2">
            {history.map((scan) => (
              <ScanHistoryItem
                key={scan.id}
                scan={scan}
                isActive={scan.id === activeScanId}
                onSelect={() => {
                  selectScan(scan.id);
                  onNavigate?.();
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-[#ebdcc8] p-4">
        <p className="text-center text-[10px] leading-relaxed text-[#8b7767]">
          Reports saved in this browser
          <br />
          <span className="text-[#736153]">Local report history</span>
        </p>
      </div>
    </aside>
  );
}
