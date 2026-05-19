"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Download,
  FileText,
  Lightbulb,
  ScanLine,
  ScanSearch,
  Shield,
  Smartphone,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  MOCK_PROBLEMS,
  MOCK_RECOMMENDATIONS,
  formatStoreUrl,
  normalizeStoreUrl,
} from "@/lib/scan-mock-data";
import { getFixesForProblem } from "@/lib/fix-mock-data";
import { getCategoryScores, getRevenueLeakBreakdown } from "@/lib/report-export";
import type { ScanRecord } from "@/lib/scan-types";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ReportSkeleton } from "@/components/ui/report-skeleton";
import { AiFixCards } from "./ai-fix-cards";
import { ProblemItem } from "./problem-item";
import { ScoreCard } from "./score-card";
import { ScoreRing } from "./score-ring";
import { SettingsWorkspace } from "./settings-workspace";
import { useScan } from "./scan-provider";

const severityStyles = {
  critical: "bg-[#f7e1d9] text-[#b35d47] ring-[#e3b3a2]",
  high: "bg-[#f4e5cf] text-[#a57536] ring-[#dec29f]",
  medium: "bg-[#f2ead9] text-[#8f7347] ring-[#ddd0b3]",
};

const scanSuggestions = ["allbirds.com", "gymshark.com", "colourpop.com"];

const implementationSteps = [
  "Ship sticky mobile Add to Cart on top product pages.",
  "Move return and shipping reassurance within 200px of the CTA.",
  "Rewrite product page headline copy around benefits and proof.",
  "Add urgency signals only where inventory or shipping cutoff data supports it.",
];

const seoIssues = [
  {
    issue: "Product title lacks buyer-intent keywords",
    severity: "Moderate",
    category: "SEO + Copy",
    impact: "$420/mo",
    confidence: 82,
  },
  {
    issue: "Meta description does not match product-page promise",
    severity: "Minor",
    category: "Search snippet",
    impact: "$180/mo",
    confidence: 74,
  },
  {
    issue: "Collection pages bury comparison language",
    severity: "Moderate",
    category: "Merchandising SEO",
    impact: "$360/mo",
    confidence: 79,
  },
];

type ResultsDashboardProps = {
  onStartScan: (url: string) => void;
  currentUserEmail?: string | null;
  currentUserName?: string | null;
};

export function ResultsDashboard({
  onStartScan,
  currentUserEmail = null,
  currentUserName = null,
}: ResultsDashboardProps) {
  const {
    activeScan,
    currentSection,
    history,
    isDownloading,
    isLoadingReport,
    downloadReport,
    selectScan,
    setCurrentSection,
  } = useScan();

  return (
    <AnimatePresence mode="wait">
      {currentSection === "scan" ? (
        <ScanWorkspace
          key="scan"
          history={history}
          onStartScan={onStartScan}
          onOpenReports={() => setCurrentSection("reports")}
        />
      ) : currentSection === "reports" ? (
        <SavedReportsWorkspace
          key="reports"
          history={history}
          activeScanId={activeScan?.id ?? null}
          isDownloading={isDownloading}
          onDownload={downloadReport}
          onSelectScan={selectScan}
          onStartScan={() => setCurrentSection("scan")}
        />
      ) : currentSection === "settings" ? (
        <SettingsWorkspace
          key="settings"
          historyCount={history.length}
          currentUserEmail={currentUserEmail}
          currentUserName={currentUserName}
        />
      ) : isLoadingReport ? (
        <ReportSkeleton key="loading" />
      ) : !activeScan ? (
        <motion.div
          key="empty"
          className="dashboard-pad"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="dashboard-inner">
            <EmptyState
              icon={ScanLine}
              title="No report selected"
              description="Start a new scan or open one of your saved reports to view the workspace."
              action={{
                label: "Scan a store",
                onClick: () => setCurrentSection("scan"),
                variant: "accent",
              }}
            />
          </div>
        </motion.div>
      ) : currentSection === "fixes" ? (
        <AiFixesWorkspace key={`fixes-${activeScan.id}`} activeScan={activeScan} />
      ) : currentSection === "competitors" ? (
        <CompetitorIntelWorkspace
          key={`competitors-${activeScan.id}`}
          activeScan={activeScan}
          onOpenOverview={() => setCurrentSection("overview")}
        />
      ) : (
        <ReportContent
          key={activeScan.id}
          activeScan={activeScan}
          history={history}
          isDownloading={isDownloading}
          onDownload={() => downloadReport(activeScan.id)}
        />
      )}
    </AnimatePresence>
  );
}

function ReportContent({
  activeScan,
  history,
  isDownloading,
  onDownload,
}: {
  activeScan: ScanRecord;
  history: ScanRecord[];
  isDownloading: boolean;
  onDownload: () => void;
}) {
  const { displayUrl, score, pagesAnalyzed, issuesFound, scannedAt } =
    activeScan;
  const categoryScores = getCategoryScores(score);
  const revenueLeaks = getRevenueLeakBreakdown(activeScan);
  const totalIssues = history.reduce((sum, scan) => sum + scan.issuesFound, 0);
  const totalRevenueRisk = history.reduce(
    (sum, scan) => sum + scan.estimatedRevenueRisk,
    0
  );
  const averageScore =
    history.length > 0
      ? Math.round(history.reduce((sum, scan) => sum + scan.score, 0) / history.length)
      : 0;
  const scannedLabel = new Date(scannedAt).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <motion.div
      className="dashboard-pad"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="dashboard-inner space-y-8">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MiniMetric
            label="Stores scanned"
            value={String(history.length)}
            tone="violet"
          />
          <MiniMetric
            label="Issues found"
            value={String(totalIssues)}
            tone="amber"
          />
          <MiniMetric
            label="Revenue at risk"
            value={`$${totalRevenueRisk.toLocaleString()}`}
            tone="violet"
          />
          <MiniMetric
            label="Avg. score"
            value={averageScore ? `${averageScore}/100` : "—"}
            tone="emerald"
          />
        </section>

        <header className="surface-panel-strong flex flex-col gap-6 rounded-[32px] p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#b56649]">
              <Sparkles className="h-4 w-4 shrink-0" />
              Saved report
              <span className="rounded-full bg-[#e4eddc] px-2 py-0.5 text-[10px] font-medium capitalize text-[#6f875e] ring-1 ring-[#cad8bf]">
                {activeScan.status}
              </span>
            </div>
            <h1 className="mt-2 break-all text-2xl font-semibold text-[#2f241d] sm:text-3xl">
              {displayUrl}
            </h1>
            <p className="mt-1 text-sm text-[#7d6959]">
              {scannedLabel} · {pagesAnalyzed} pages · {issuesFound} issues
            </p>
          </div>
          <div className="flex flex-col items-center gap-4 sm:shrink-0 sm:items-end">
            <ScoreRing score={score} />
            <Button
              variant="secondary"
              onClick={onDownload}
              disabled={isDownloading}
            >
              <Download className="h-4 w-4" />
              {isDownloading ? "Preparing…" : "Download Report"}
            </Button>
          </div>
        </header>

        <section className="surface-panel rounded-[30px] bg-gradient-to-br from-[#fff8f3] via-[rgba(255,250,244,0.86)] to-[#f4e6d7] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f6e1d8]">
                <DollarSign className="h-5 w-5 text-[#b35d47]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#2f241d]">
                  Revenue Leaks
                </h2>
                <p className="text-sm text-[#7b6758]">
                  Estimated monthly loss from fixable issues
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-3xl font-bold text-[#b35d47] sm:text-4xl">
                ${activeScan.estimatedRevenueRisk.toLocaleString()}
                <span className="text-lg font-normal text-[#8b7767]">/mo</span>
              </p>
              <p className="text-xs text-[#8b7767]">at current traffic levels</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {revenueLeaks.map((leak) => (
              <article
                key={leak.id}
                className="surface-panel-soft rounded-2xl p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium text-[#2f241d]">
                    {leak.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${severityStyles[leak.severity]}`}
                  >
                    {leak.severity}
                  </span>
                </div>
                <p className="mt-2 text-lg font-semibold text-[#b35d47]">
                  {leak.impactLabel}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#7b6758]">
                  {leak.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-8 xl:grid-cols-5 xl:gap-10">
          <section className="xl:col-span-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#b78345]" />
              <h2 className="text-lg font-semibold text-[#2f241d]">
                Top 5 Problems
              </h2>
            </div>
            <ul className="mt-4 space-y-3">
              {MOCK_PROBLEMS.map((problem, i) => (
                <ProblemItem
                  key={`${activeScan.id}-${problem.rank}`}
                  problem={problem}
                  index={i}
                />
              ))}
            </ul>
          </section>

          <section className="xl:col-span-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[#b56649]" />
              <h2 className="text-lg font-semibold text-[#2f241d]">
                AI Fix Recommendations
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {MOCK_RECOMMENDATIONS.map((rec) => (
                <article
                  key={rec.id}
                  className="surface-panel rounded-[24px] p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3e0d4] text-sm font-bold text-[#b56649]">
                        P{rec.priority}
                      </span>
                      <h3 className="font-medium text-[#2f241d]">{rec.title}</h3>
                    </div>
                    <span className="w-fit shrink-0 rounded-full bg-[#e4eddc] px-2.5 py-1 text-xs font-medium text-[#6f875e]">
                      {rec.lift}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#6f5b4d]">
                    {rec.description}
                  </p>
                  <span className="mt-3 inline-block rounded-md bg-[rgba(255,255,255,0.62)] px-2 py-1 text-xs text-[#826d5d]">
                    Effort: {rec.effort}
                  </span>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section>
          <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <article className="surface-panel rounded-[24px] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b56649]">
                Why this matters
              </p>
              <h2 className="mt-3 text-lg font-semibold text-[#2f241d]">
                The report is prioritizing buyer hesitation, not surface polish.
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#6f5b4d]">
                StoreScope weighs mobile friction, trust placement, copy clarity,
                and checkout expectations because those moments decide whether a
                shopper keeps moving or abandons the session.
              </p>
            </article>

            <article className="surface-panel rounded-[24px] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b56649]">
                Implementation steps
              </p>
              <div className="mt-4 grid gap-2">
                {implementationSteps.map((step, index) => (
                  <div
                    key={step}
                    className="flex items-start gap-3 rounded-2xl border border-[#eadcc8] bg-[rgba(255,255,255,0.56)] px-4 py-3"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#f3e0d4] text-xs font-bold text-[#b56649]">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-6 text-[#5f4c40]">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#2f241d]">
            Capability radar
          </h2>
          <p className="mt-1 text-sm text-[#826d5d]">
            Breakdown for this scan
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <ScoreCard
              label="Mobile UX Score"
              score={categoryScores.mobileUx}
              icon={Smartphone}
              description="Touch targets, sticky CTAs, and mobile checkout flow."
              delay={0.1}
            />
            <ScoreCard
              label="Trust Score"
              score={categoryScores.trust}
              icon={Shield}
              description="Reviews, policies, badges, and risk-reversal copy."
              delay={0.15}
            />
            <ScoreCard
              label="Copywriting Score"
              score={categoryScores.copywriting}
              icon={FileText}
              description="Headlines, benefits, urgency, and CTA clarity."
              delay={0.2}
            />
          </div>
        </section>

        <section className="surface-panel rounded-[24px] p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#2f241d]">
                SEO Issues Found
              </h2>
              <p className="mt-1 text-sm text-[#826d5d]">
                SEO-related Conversion Issues
              </p>
            </div>
            <span className="w-fit rounded-full bg-[#f4e5cf] px-3 py-1 text-xs font-semibold text-[#a57536] ring-1 ring-[#dec29f]">
              {seoIssues.length} issues
            </span>
          </div>

          <div className="mt-5 grid gap-3">
            {seoIssues.map((issue, index) => (
              <article
                key={issue.issue}
                className="rounded-2xl border border-[#eadcc8] bg-[rgba(255,255,255,0.58)] p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#f3e0d4] text-xs font-bold text-[#b56649]">
                        {index + 1}
                      </span>
                      <h3 className="font-medium text-[#2f241d]">
                        {issue.issue}
                      </h3>
                    </div>
                    <div className="mt-3 grid gap-2 text-xs text-[#7b6758] sm:grid-cols-2">
                      <span>
                        <strong className="font-semibold text-[#5f4c40]">
                          Category:
                        </strong>{" "}
                        {issue.category}
                      </span>
                      <span>
                        <strong className="font-semibold text-[#5f4c40]">
                          Impact:
                        </strong>{" "}
                        {issue.impact}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs text-[#8d7767]">Confidence</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#f0e6d8]">
                        <div
                          className="h-full rounded-full bg-[#c2440e]"
                          style={{ width: `${issue.confidence}%` }}
                        />
                      </div>
                      <span className="text-xs font-bold text-[#b56649]">
                        {issue.confidence}%
                      </span>
                    </div>
                  </div>
                  <span className="w-fit rounded-md bg-[#fffbeb] px-2.5 py-1 text-xs font-semibold text-[#c8700a]">
                    {issue.severity}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}

function ScanWorkspace({
  history,
  onStartScan,
  onOpenReports,
}: {
  history: ScanRecord[];
  onStartScan: (url: string) => void;
  onOpenReports: () => void;
}) {
  const [url, setUrl] = useState("");
  const previewUrl = useMemo(() => formatStoreUrl(url), [url]);
  const normalizedUrl = useMemo(() => normalizeStoreUrl(url), [url]);
  const lastScan = history[0] ?? null;

  return (
    <motion.div
      className="dashboard-pad"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="dashboard-inner space-y-8">
        <section className="surface-panel-strong rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#f4dfd3] px-3 py-1 text-xs font-medium text-[#b56649] ring-1 ring-[#e4c3b3]">
                <ScanSearch className="h-3.5 w-3.5" />
                Scan workspace
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#2f241d] sm:text-4xl">
                Analyze your Shopify store
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#6f5b4d] sm:text-base">
                Paste your store URL and get a full AI audit in 30 seconds. No
                login required.
              </p>
            </div>

            <div className="surface-panel-soft rounded-[26px] p-4 lg:w-[320px]">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                Workspace status
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <MiniMetric
                  label="Saved reports"
                  value={String(history.length)}
                  tone="violet"
                />
                <MiniMetric
                  label="Last scanned"
                  value={lastScan ? lastScan.displayUrl : "None yet"}
                  tone="emerald"
                />
                <MiniMetric
                  label="Ready to scan"
                  value={url.trim() ? "Yes" : "Waiting"}
                  tone="amber"
                />
              </div>
            </div>
          </div>

          <form
            className="surface-panel-soft mt-8 rounded-[26px] p-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (url.trim()) onStartScan(url.trim());
            }}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="scan-store-url"
                  className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]"
                >
                  Store URL
                </label>
                <input
                  id="scan-store-url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="yourstore.com or https://yourstore.com"
                  className="w-full rounded-xl border border-[#e5d4c0] bg-[rgba(255,255,255,0.72)] px-4 py-3 text-sm text-[#2f241d] placeholder:text-[#9a8474] focus:border-[#cf7c59]/40 focus:outline-none"
                  required
                />
              </div>

              <div className="flex shrink-0 flex-col gap-2 lg:pt-6">
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  disabled={!url.trim()}
                >
                  Start Scan
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="lg" onClick={onOpenReports}>
                  Open saved reports
                </Button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#8d7767]">Try one:</span>
              {scanSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setUrl(suggestion)}
                  className="rounded-full border border-[#e7d6c2] bg-[rgba(255,255,255,0.7)] px-3 py-1.5 text-xs text-[#6f5b4d] transition hover:border-[#d8c3aa] hover:bg-[#fffaf4] hover:text-[#2f241d]"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-[#e7d6c2] bg-[rgba(255,255,255,0.48)] px-4 py-3 text-sm text-[#6f5b4d]">
              {previewUrl ? (
                <>
                  Ready to analyze:{" "}
                  <span className="font-medium text-[#2f241d]">{previewUrl}</span>
                  <span className="block pt-1 text-xs text-[#8d7767]">
                    Stored as {normalizedUrl}
                  </span>
                </>
              ) : (
                    "Paste any Shopify domain or storefront URL to start a scan."
              )}
            </div>
          </form>
        </section>
      </div>
    </motion.div>
  );
}

function SavedReportsWorkspace({
  history,
  activeScanId,
  isDownloading,
  onDownload,
  onSelectScan,
  onStartScan,
}: {
  history: ScanRecord[];
  activeScanId: string | null;
  isDownloading: boolean;
  onDownload: (scanId?: string) => void;
  onSelectScan: (id: string) => void;
  onStartScan: () => void;
}) {
  return (
    <motion.div
      className="dashboard-pad"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="dashboard-inner space-y-8">
        <section className="surface-panel-strong rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                Saved reports
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-[#2f241d]">
                Report library
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6f5b4d]">
                Re-open any previous scan, jump back into its report, or export
                it again without leaving the workspace.
              </p>
            </div>
            <Button variant="accent" onClick={onStartScan}>
              Scan another store
            </Button>
          </div>

          {history.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={FileText}
                title="No saved reports yet"
                description="Run your first scan and StoreScope will keep the report library here for quick re-open and export."
                action={{
                  label: "Start first scan",
                  onClick: onStartScan,
                  variant: "accent",
                }}
              />
            </div>
          ) : (
            <div className="mt-8 overflow-hidden rounded-[28px] border border-[#eadcc8] bg-[rgba(255,250,244,0.68)] shadow-[0_18px_50px_-34px_rgba(136,96,62,0.24)]">
              <div className="overflow-x-auto">
                <div className="min-w-[700px]">
                  <div className="grid grid-cols-[minmax(0,1.7fr)_110px_120px_140px] gap-4 border-b border-[#eadcc8] bg-[#f7efe5] px-4 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                    <div>Store</div>
                    <div>Score</div>
                    <div>Scanned</div>
                    <div>Actions</div>
                  </div>
                  <div className="divide-y divide-[#eadcc8]">
                    {history.map((scan) => (
                      <div
                        key={scan.id}
                        className="grid grid-cols-[minmax(0,1.7fr)_110px_120px_140px] gap-4 px-4 py-4 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#2f241d]">
                            {scan.displayUrl}
                          </div>
                          <div className="mt-1 text-xs text-[#826d5d]">
                            {scan.pagesAnalyzed} pages • {scan.issuesFound} issues
                            {scan.id === activeScanId ? " • Active" : ""}
                          </div>
                        </div>
                        <div className="font-medium text-[#4f3d31]">
                          {scan.score}
                        </div>
                        <div className="text-[#7b6758]">
                          {new Date(scan.scannedAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectScan(scan.id)}
                            className="text-xs font-medium text-[#b56649] transition hover:text-[#9d5a41]"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownload(scan.id)}
                            className="text-xs font-medium text-[#826d5d] transition hover:text-[#2f241d]"
                          >
                            {isDownloading ? "Preparing…" : "Export"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}

function AiFixesWorkspace({ activeScan }: { activeScan: ScanRecord }) {
  return (
    <motion.div
      className="dashboard-pad"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="dashboard-inner space-y-8">
        <section className="surface-panel-strong rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                AI auto-fix
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-[#2f241d]">
                AI-generated copy fixes for {activeScan.displayUrl}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6f5b4d]">
                Paste-ready Shopify copy for each issue, with CTA rewrites,
                trust callouts, and mobile UX guidance ready for the theme
                editor.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <MiniMetric
                label="Priority actions"
                value={String(MOCK_RECOMMENDATIONS.length)}
                tone="violet"
              />
              <MiniMetric
                label="Fastest lift"
                value={MOCK_RECOMMENDATIONS[0]?.lift ?? "+0%"}
                tone="emerald"
              />
              <MiniMetric
                label="Mobile focus"
                value="3 fixes"
                tone="amber"
              />
            </div>
          </div>
        </section>

        <div className="space-y-4">
          {MOCK_PROBLEMS.map((problem, index) => (
            <motion.section
              key={`${activeScan.id}-fix-${problem.rank}`}
              className="surface-panel rounded-[28px] p-5"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#f3e0d4] px-2 py-1 text-xs font-semibold text-[#b56649]">
                      P{problem.rank}
                    </span>
                    <span className="text-xs text-[#826d5d]">
                      {problem.category}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-semibold text-[#2f241d]">
                    {problem.title}
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-7 text-[#6f5b4d]">
                    {problem.detail}
                  </p>
                </div>
                <div className="rounded-full bg-[#f4e5cf] px-3 py-1 text-xs font-medium text-[#a57536] ring-1 ring-[#dec29f]">
                  {problem.impact} impact
                </div>
              </div>

              <AiFixCards fixes={getFixesForProblem(problem.rank)} />
            </motion.section>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function CompetitorIntelWorkspace({
  activeScan,
  onOpenOverview,
}: {
  activeScan: ScanRecord;
  onOpenOverview: () => void;
}) {
  const competitors = useMemo(
    () => buildCompetitorInsights(activeScan),
    [activeScan]
  );
  const benchmarkScore = Math.min(96, activeScan.score + 9);
  const opportunityGap = Math.max(4, benchmarkScore - activeScan.score);

  return (
    <motion.div
      className="dashboard-pad"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="dashboard-inner space-y-8">
        <section className="surface-panel-strong rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                Competitor intel
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-[#2f241d]">
                Where {activeScan.displayUrl} is losing ground
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6f5b4d]">
                Use benchmark-style competitor notes to spot offer framing,
                trust, and merchandising gaps before you prioritize the next
                round of fixes.
              </p>
            </div>

            <Button variant="secondary" onClick={onOpenOverview}>
              Open report overview
            </Button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <MiniMetric
              label="Benchmark score"
              value={String(benchmarkScore)}
              tone="emerald"
            />
            <MiniMetric
              label="Opportunity gap"
              value={`${opportunityGap} pts`}
              tone="violet"
            />
            <MiniMetric
              label="Fastest category"
              value="Trust + mobile"
              tone="amber"
            />
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          {competitors.map((competitor, index) => (
            <motion.article
              key={competitor.name}
              className="surface-panel rounded-[28px] p-5"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#8d7767]">
                    Competitor
                  </p>
                  <h2 className="mt-2 text-lg font-semibold text-[#2f241d]">
                    {competitor.name}
                  </h2>
                </div>
                <div className="rounded-full bg-[rgba(255,255,255,0.68)] px-3 py-1 text-xs font-medium text-[#6f5b4d] ring-1 ring-[#ebdcc8]">
                  {competitor.overlap}
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <IntelItem
                  icon={TrendingUp}
                  label="What they do better"
                  body={competitor.advantage}
                  accent="text-[#6f875e]"
                />
                <IntelItem
                  icon={Target}
                  label="Where you can win"
                  body={competitor.opportunity}
                  accent="text-[#b56649]"
                />
                <IntelItem
                  icon={Sparkles}
                  label="Recommended move"
                  body={competitor.nextMove}
                  accent="text-[#b78345]"
                />
              </div>
            </motion.article>
          ))}
        </section>
      </div>
    </motion.div>
  );
}

function MiniMetric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "violet" | "emerald" | "amber";
}) {
  const toneClass =
    tone === "emerald"
      ? "text-[#6f875e]"
      : tone === "amber"
        ? "text-[#b78345]"
        : "text-[#b56649]";

  return (
    <div className="surface-panel-soft rounded-[24px] px-4 py-4">
      <div className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
        {label}
      </div>
      <div className={`mt-3 text-lg font-semibold ${toneClass}`}>{value}</div>
    </div>
  );
}

function IntelItem({
  icon: Icon,
  label,
  body,
  accent,
}: {
  icon: typeof TrendingUp;
  label: string;
  body: string;
  accent: string;
}) {
  return (
    <div className="surface-panel-soft rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${accent}`} />
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
          {label}
        </p>
      </div>
      <p className="mt-3 text-sm leading-7 text-[#5f4c40]">{body}</p>
    </div>
  );
}

function buildCompetitorInsights(activeScan: ScanRecord) {
  const root = activeScan.displayUrl.split(".")[0] ?? "benchmark";
  const capitalizedRoot =
    root.charAt(0).toUpperCase() + root.slice(1).replace(/-/g, " ");

  return [
    {
      name: `${capitalizedRoot} Prime`,
      overlap: "High overlap",
      advantage:
        "Cleaner headline hierarchy and stronger above-the-fold trust stack make the first product page screen easier to commit to.",
      opportunity:
        "A clearer shipping promise and more visible guest checkout path would neutralize most of this edge quickly.",
      nextMove:
        "Mirror their trust layout first, then test a sharper PDP CTA cluster before changing anything deeper in checkout.",
    },
    {
      name: `${capitalizedRoot} Collective`,
      overlap: "Mid overlap",
      advantage:
        "They package reviews, guarantee copy, and merchandising badges into a tighter mobile purchase path with less friction.",
      opportunity:
        "Your visual merchandising can compete if the product page story becomes more benefit-led and less buried under long descriptions.",
      nextMove:
        "Prioritize sticky mobile add-to-cart, compress long copy, and surface the return policy closer to the CTA group.",
    },
    {
      name: `${capitalizedRoot} Studio`,
      overlap: "Offer overlap",
      advantage:
        "Their category pages create stronger urgency and product filtering cues, which likely lifts click-through into key PDPs.",
      opportunity:
        "You can out-position them by making value proof more explicit and removing the shipping-cost surprise later in the funnel.",
      nextMove:
        "Run a cart transparency test next: estimated shipping, delivery expectations, and a reinforced value proposition at checkout entry.",
    },
  ];
}
