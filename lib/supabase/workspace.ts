"use client";

import { estimateRevenueAtRisk } from "@/lib/report-export";
import type { ScanRecord, ScanStatus } from "@/lib/scan-types";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  normalizeWorkspaceName,
  normalizeWorkspaceSettings,
  type WorkspaceSettingsSnapshot,
} from "@/lib/workspace-types";

type StoreScanRow = {
  id: string;
  user_id: string;
  store_url: string;
  display_url: string;
  score: number;
  scanned_at: string;
  status: string;
  pages_analyzed: number;
  issues_found: number;
  estimated_revenue_risk: number | null;
};

type WorkspaceSettingsRow = {
  user_id: string;
  display_name: string | null;
  weekly_report: boolean | null;
  competitor_alerts: boolean | null;
  product_updates: boolean | null;
  marketing_emails: boolean | null;
};

type WorkspaceSyncError = {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
};

const VALID_SCAN_STATUSES = new Set<ScanStatus>([
  "complete",
  "in_progress",
  "archived",
]);

const SCHEMA_ERROR_CODES = new Set(["42P01", "PGRST205"]);

function getSupabaseClient() {
  const supabase = createSupabaseBrowserClient();

  if (!supabase) {
    throw new Error("Supabase is not configured for StoreScope.");
  }

  return supabase;
}

function normalizeScanStatus(value?: string | null): ScanStatus {
  return VALID_SCAN_STATUSES.has(value as ScanStatus)
    ? (value as ScanStatus)
    : "complete";
}

function normalizeScanRecord(scan: Partial<ScanRecord>): ScanRecord {
  const score = typeof scan.score === "number" ? scan.score : 0;
  const pagesAnalyzed =
    typeof scan.pagesAnalyzed === "number" ? scan.pagesAnalyzed : 0;
  const issuesFound = typeof scan.issuesFound === "number" ? scan.issuesFound : 0;
  const scannedAt =
    typeof scan.scannedAt === "string" && Number.isFinite(Date.parse(scan.scannedAt))
      ? scan.scannedAt
      : new Date().toISOString();

  return {
    id: typeof scan.id === "string" ? scan.id : `scan-${crypto.randomUUID()}`,
    storeUrl: typeof scan.storeUrl === "string" ? scan.storeUrl : "",
    displayUrl: typeof scan.displayUrl === "string" ? scan.displayUrl : "",
    score,
    scannedAt,
    status: normalizeScanStatus(scan.status),
    pagesAnalyzed,
    issuesFound,
    estimatedRevenueRisk:
      typeof scan.estimatedRevenueRisk === "number"
        ? scan.estimatedRevenueRisk
        : estimateRevenueAtRisk({
            score,
            issuesFound,
            pagesAnalyzed,
          }),
  };
}

function toScanRecord(row: Partial<StoreScanRow>): ScanRecord {
  return normalizeScanRecord({
    id: row.id,
    storeUrl: row.store_url,
    displayUrl: row.display_url,
    score: row.score,
    scannedAt: row.scanned_at,
    status: row.status as ScanStatus,
    pagesAnalyzed: row.pages_analyzed,
    issuesFound: row.issues_found,
    estimatedRevenueRisk: row.estimated_revenue_risk ?? undefined,
  });
}

function toStoreScanRow(userId: string, scan: ScanRecord): StoreScanRow {
  return {
    id: scan.id,
    user_id: userId,
    store_url: scan.storeUrl,
    display_url: scan.displayUrl,
    score: scan.score,
    scanned_at: scan.scannedAt,
    status: scan.status,
    pages_analyzed: scan.pagesAnalyzed,
    issues_found: scan.issuesFound,
    estimated_revenue_risk: scan.estimatedRevenueRisk,
  };
}

function toWorkspaceSettingsRow(
  userId: string,
  snapshot: WorkspaceSettingsSnapshot
): WorkspaceSettingsRow {
  return {
    user_id: userId,
    display_name: normalizeWorkspaceName(snapshot.name),
    weekly_report: snapshot.settings.weeklyReport,
    competitor_alerts: snapshot.settings.competitorAlerts,
    product_updates: snapshot.settings.productUpdates,
    marketing_emails: snapshot.settings.marketingEmails,
  };
}

function isSchemaSyncError(error: unknown) {
  const syncError = error as WorkspaceSyncError | null;

  if (!syncError) {
    return false;
  }

  if (syncError.code && SCHEMA_ERROR_CODES.has(syncError.code)) {
    return true;
  }

  const message = `${syncError.message ?? ""} ${syncError.details ?? ""}`.toLowerCase();

  return (
    message.includes("store_scans") ||
    message.includes("workspace_settings") ||
    message.includes("schema cache")
  );
}

export function getCloudSyncFallbackMessage({
  subject,
  error,
}: {
  subject: "scan" | "settings";
  error: unknown;
}) {
  const localPrefix =
    subject === "scan" ? "Scan saved locally." : "Preferences saved locally.";

  return isSchemaSyncError(error)
    ? `${localPrefix} Cloud sync needs the StoreScope Supabase tables first.`
    : `${localPrefix} Cloud sync is unavailable right now.`;
}

export function mergeScanHistories(...histories: ScanRecord[][]) {
  const merged = new Map<string, ScanRecord>();

  for (const history of histories) {
    for (const scan of history) {
      if (!scan?.id) {
        continue;
      }

      merged.set(scan.id, normalizeScanRecord(scan));
    }
  }

  return Array.from(merged.values()).sort((left, right) => {
    return Date.parse(right.scannedAt) - Date.parse(left.scannedAt);
  });
}

export async function loadStoreScans(userId: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("store_scans")
    .select(
      "id, user_id, store_url, display_url, score, scanned_at, status, pages_analyzed, issues_found, estimated_revenue_risk"
    )
    .eq("user_id", userId)
    .order("scanned_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => toScanRecord(row as Partial<StoreScanRow>));
}

export async function persistStoreScans(userId: string, scans: ScanRecord[]) {
  if (scans.length === 0) {
    return;
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.from("store_scans").upsert(
    scans.map((scan) => toStoreScanRow(userId, normalizeScanRecord(scan))),
    {
      onConflict: "user_id,id",
    }
  );

  if (error) {
    throw error;
  }
}

export async function loadWorkspaceSettings(userId: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("workspace_settings")
    .select(
      "user_id, display_name, weekly_report, competitor_alerts, product_updates, marketing_emails"
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const row = data as WorkspaceSettingsRow;

  return {
    name: normalizeWorkspaceName(row.display_name),
    settings: normalizeWorkspaceSettings({
      weeklyReport: row.weekly_report ?? undefined,
      competitorAlerts: row.competitor_alerts ?? undefined,
      productUpdates: row.product_updates ?? undefined,
      marketingEmails: row.marketing_emails ?? undefined,
    }),
  } satisfies WorkspaceSettingsSnapshot;
}

export async function persistWorkspaceSettings(
  userId: string,
  snapshot: WorkspaceSettingsSnapshot
) {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("workspace_settings").upsert(
    toWorkspaceSettingsRow(userId, {
      name: normalizeWorkspaceName(snapshot.name),
      settings: normalizeWorkspaceSettings(snapshot.settings),
    }),
    {
      onConflict: "user_id",
    }
  );

  if (error) {
    throw error;
  }
}
