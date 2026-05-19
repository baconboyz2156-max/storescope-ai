import {
  MOCK_PROBLEMS,
  MOCK_RECOMMENDATIONS,
  MOCK_REVENUE_LEAKS,
} from "@/lib/scan-mock-data";
import type { ScanRecord } from "@/lib/scan-types";

function parseImpactLabel(impact: string) {
  return parseInt(impact.replace(/[^0-9]/g, ""), 10);
}

const BASE_REVENUE_TOTAL = MOCK_REVENUE_LEAKS.reduce((sum, leak) => {
  return sum + parseImpactLabel(leak.impact);
}, 0);

export function getCategoryScores(overall: number) {
  return {
    mobileUx: Math.max(45, Math.min(95, overall - 4 + (overall % 7))),
    trust: Math.max(40, Math.min(90, overall - 11 + (overall % 5))),
    copywriting: Math.max(50, Math.min(95, overall + 2 - (overall % 3))),
  };
}

export function estimateRevenueAtRisk({
  score,
  issuesFound,
  pagesAnalyzed,
}: Pick<ScanRecord, "score" | "issuesFound" | "pagesAnalyzed">) {
  const weightedRisk =
    issuesFound * 118 + (100 - score) * 42 + Math.max(0, pagesAnalyzed - 30) * 18;

  return Math.max(1800, Math.min(14800, Math.round(weightedRisk / 10) * 10));
}

export function getRevenueLeakBreakdown(scan: ScanRecord) {
  return MOCK_REVENUE_LEAKS.map((leak) => {
    const share = parseImpactLabel(leak.impact) / BASE_REVENUE_TOTAL;
    const impactValue = Math.max(
      160,
      Math.round(scan.estimatedRevenueRisk * share / 10) * 10
    );

    return {
      ...leak,
      impactValue,
      impactLabel: `$${impactValue.toLocaleString()}/mo`,
    };
  });
}

export function buildReportMarkdown(scan: ScanRecord) {
  const categoryScores = getCategoryScores(scan.score);
  const revenueLeaks = getRevenueLeakBreakdown(scan);
  const scannedLabel = new Date(scan.scannedAt).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return [
    `# StoreScope AI Report: ${scan.displayUrl}`,
    "",
    `Scanned: ${scannedLabel}`,
    `Store URL: ${scan.storeUrl}`,
    `Store score: ${scan.score}/100`,
    `Pages analyzed: ${scan.pagesAnalyzed}`,
    `Issues found: ${scan.issuesFound}`,
    "",
    "## Revenue at Risk",
    "",
    `Estimated monthly revenue leak: $${scan.estimatedRevenueRisk.toLocaleString()}/mo`,
    "",
    ...revenueLeaks.flatMap((leak) => [
      `- ${leak.title} (${leak.severity})`,
      `  Impact: ${leak.impactLabel}`,
      `  ${leak.description}`,
    ]),
    "",
    "## Category Scores",
    "",
    `- Mobile UX: ${categoryScores.mobileUx}/100`,
    `- Trust: ${categoryScores.trust}/100`,
    `- Copywriting: ${categoryScores.copywriting}/100`,
    "",
    "## Priority Problems",
    "",
    ...MOCK_PROBLEMS.flatMap((problem) => [
      `### ${problem.rank}. ${problem.title}`,
      `Category: ${problem.category}`,
      `Impact: ${problem.impact}`,
      `${problem.detail}`,
      "",
    ]),
    "## Recommended Actions",
    "",
    ...MOCK_RECOMMENDATIONS.flatMap((rec) => [
      `### P${rec.priority}: ${rec.title}`,
      `Estimated lift: ${rec.lift}`,
      `Effort: ${rec.effort}`,
      `${rec.description}`,
      "",
    ]),
  ].join("\n");
}

export function downloadTextFile(
  fileName: string,
  content: string,
  mimeType = "text/plain;charset=utf-8"
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
