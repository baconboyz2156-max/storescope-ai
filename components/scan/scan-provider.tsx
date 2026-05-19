"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { scoreFromUrl } from "@/lib/fix-mock-data";
import { formatStoreUrl, normalizeStoreUrl } from "@/lib/scan-mock-data";
import {
  buildReportMarkdown,
  downloadTextFile,
  estimateRevenueAtRisk,
} from "@/lib/report-export";
import type { DashboardSection, ScanRecord } from "@/lib/scan-types";
import {
  getCloudSyncFallbackMessage,
  loadStoreScans,
  mergeScanHistories,
  persistStoreScans,
} from "@/lib/supabase/workspace";

const STORAGE_KEY = "storescope-workspace-v1";
const DASHBOARD_SECTIONS: DashboardSection[] = [
  "overview",
  "scan",
  "fixes",
  "competitors",
  "reports",
  "settings",
];

type PersistedScanState = {
  history: ScanRecord[];
  activeScanId: string | null;
  currentSection: DashboardSection;
};

function isDashboardSection(value: unknown): value is DashboardSection {
  return DASHBOARD_SECTIONS.includes(value as DashboardSection);
}

function getScanStorageKey(currentUserId?: string | null) {
  return currentUserId ? `${STORAGE_KEY}:${currentUserId}` : STORAGE_KEY;
}

function readPersistedScanState(storageKey: string): PersistedScanState {
  if (typeof window === "undefined") {
    return {
      history: [],
      activeScanId: null,
      currentSection: "scan",
    };
  }

  try {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return {
        history: [],
        activeScanId: null,
        currentSection: "scan",
      };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedScanState>;
    const history = Array.isArray(parsed.history)
      ? parsed.history.map((scan) => ({
          ...scan,
          estimatedRevenueRisk:
            typeof scan.estimatedRevenueRisk === "number"
              ? scan.estimatedRevenueRisk
              : estimateRevenueAtRisk({
                  score: scan.score,
                  issuesFound: scan.issuesFound,
                  pagesAnalyzed: scan.pagesAnalyzed,
                }),
        }))
      : [];
    const activeScanId =
      typeof parsed.activeScanId === "string" ? parsed.activeScanId : null;
    const currentSection = isDashboardSection(parsed.currentSection)
      ? parsed.currentSection
      : history.length > 0
        ? "overview"
        : "scan";

    return {
      history,
      activeScanId,
      currentSection,
    };
  } catch {
    window.localStorage.removeItem(storageKey);

    return {
      history: [],
      activeScanId: null,
      currentSection: "scan",
    };
  }
}

type ScanContextValue = {
  history: ScanRecord[];
  activeScanId: string | null;
  activeScan: ScanRecord | null;
  currentSection: DashboardSection;
  hasHydrated: boolean;
  isLoadingReport: boolean;
  isDownloading: boolean;
  toast: string | null;
  currentUserId: string | null;
  isCloudSyncEnabled: boolean;
  showToast: (message: string) => void;
  saveScan: (storeUrl: string) => ScanRecord;
  selectScan: (id: string) => void;
  setCurrentSection: (section: DashboardSection) => void;
  downloadReport: (scanId?: string) => void;
  clearToast: () => void;
  ensureActiveScan: () => void;
};

const ScanContext = createContext<ScanContextValue | null>(null);

export function ScanProvider({
  children,
  currentUserId = null,
  supabaseConfigured = false,
}: {
  children: ReactNode;
  currentUserId?: string | null;
  supabaseConfigured?: boolean;
}) {
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [activeScanId, setActiveScanId] = useState<string | null>(null);
  const [currentSection, setCurrentSectionState] =
    useState<DashboardSection>("scan");
  const [hasHydrated, setHasHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const historyRef = useRef<ScanRecord[]>([]);
  const activeScanIdRef = useRef<string | null>(null);
  const currentSectionRef = useRef<DashboardSection>("scan");
  const migratedLegacyStorageRef = useRef(false);
  const hasWarnedAboutCloudSyncRef = useRef(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const downloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isCloudSyncEnabled = Boolean(currentUserId && supabaseConfigured);

  const activeScan = useMemo(
    () => history.find((scan) => scan.id === activeScanId) ?? null,
    [history, activeScanId]
  );

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    activeScanIdRef.current = activeScanId;
  }, [activeScanId]);

  useEffect(() => {
    currentSectionRef.current = currentSection;
  }, [currentSection]);

  useEffect(() => {
    hasWarnedAboutCloudSyncRef.current = false;
  }, [currentUserId, isCloudSyncEnabled]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (reportTimerRef.current) clearTimeout(reportTimerRef.current);
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      const storageKey = getScanStorageKey(currentUserId);
      const persistedState = readPersistedScanState(storageKey);
      const shouldMigrateLegacyState =
        Boolean(currentUserId) &&
        persistedState.history.length === 0 &&
        !persistedState.activeScanId &&
        !window.localStorage.getItem(storageKey);

      if (shouldMigrateLegacyState) {
        const legacyState = readPersistedScanState(STORAGE_KEY);
        const hasLegacyState =
          legacyState.history.length > 0 ||
          legacyState.activeScanId !== null ||
          legacyState.currentSection !== "scan";

        if (hasLegacyState) {
          migratedLegacyStorageRef.current = true;
          setHistory(legacyState.history);
          setActiveScanId(legacyState.activeScanId);
          setCurrentSectionState(legacyState.currentSection);
          setHasHydrated(true);
          return;
        }
      }

      setHistory(persistedState.history);
      setActiveScanId(persistedState.activeScanId);
      setCurrentSectionState(persistedState.currentSection);
      setHasHydrated(true);
    }, 0);

    return () => clearTimeout(hydrateTimer);
  }, [currentUserId]);

  useEffect(() => {
    if (!hasHydrated || !isCloudSyncEnabled || !currentUserId) {
      return;
    }

    const userId = currentUserId;
    let cancelled = false;

    async function syncCloudHistory() {
      try {
        const localHistory = historyRef.current;
        const cloudHistory = await loadStoreScans(userId);

        if (cancelled) {
          return;
        }

        const mergedHistory = mergeScanHistories(cloudHistory, localHistory);
        const cloudIds = new Set(cloudHistory.map((scan) => scan.id));
        const localOnlyScans = localHistory.filter((scan) => !cloudIds.has(scan.id));

        setHistory(mergedHistory);
        setActiveScanId((currentId) => {
          if (currentId && mergedHistory.some((scan) => scan.id === currentId)) {
            return currentId;
          }

          return mergedHistory[0]?.id ?? null;
        });

        if (
          !activeScanIdRef.current &&
          currentSectionRef.current === "scan" &&
          mergedHistory.length > 0
        ) {
          setCurrentSectionState("overview");
        }

        if (localOnlyScans.length > 0) {
          await persistStoreScans(userId, localOnlyScans);
        }
      } catch (error) {
        console.error("Failed to sync StoreScope scan history.", error);
      }
    }

    void syncCloudHistory();

    return () => {
      cancelled = true;
    };
  }, [currentUserId, hasHydrated, isCloudSyncEnabled]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    const payload: PersistedScanState = {
      history,
      activeScanId,
      currentSection,
    };

    window.localStorage.setItem(
      getScanStorageKey(currentUserId),
      JSON.stringify(payload)
    );

    if (currentUserId && migratedLegacyStorageRef.current) {
      window.localStorage.removeItem(STORAGE_KEY);
      migratedLegacyStorageRef.current = false;
    }
  }, [history, activeScanId, currentSection, hasHydrated, currentUserId]);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const saveScan = useCallback(
    (storeUrl: string) => {
      const normalizedStoreUrl = normalizeStoreUrl(storeUrl);
      const displayUrl = formatStoreUrl(normalizedStoreUrl);
      const record: ScanRecord = {
        id:
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? `scan-${crypto.randomUUID()}`
            : `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        storeUrl: normalizedStoreUrl,
        displayUrl,
        score: scoreFromUrl(displayUrl),
        scannedAt: new Date().toISOString(),
        status: "complete",
        pagesAnalyzed: 40 + Math.floor(Math.random() * 20),
        issuesFound: 18 + Math.floor(Math.random() * 12),
        estimatedRevenueRisk: 0,
      };

      record.estimatedRevenueRisk = estimateRevenueAtRisk(record);

      setHistory((currentHistory) => mergeScanHistories([record], currentHistory));
      setActiveScanId(record.id);
      setCurrentSectionState("overview");
      setIsLoadingReport(false);
      showToast(`Scan complete for ${displayUrl}`);

      if (isCloudSyncEnabled && currentUserId) {
        void persistStoreScans(currentUserId, [record]).catch((error) => {
          console.error("Failed to save StoreScope scan to Supabase.", error);

          if (!hasWarnedAboutCloudSyncRef.current) {
            hasWarnedAboutCloudSyncRef.current = true;
            showToast(getCloudSyncFallbackMessage({ subject: "scan", error }));
          }
        });
      }

      return record;
    },
    [currentUserId, isCloudSyncEnabled, showToast]
  );

  const selectScan = useCallback(
    (id: string) => {
      if (id === activeScanId) {
        setCurrentSectionState("overview");
        return;
      }

      setIsLoadingReport(true);
      setActiveScanId(id);
      setCurrentSectionState("overview");
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (reportTimerRef.current) clearTimeout(reportTimerRef.current);
      reportTimerRef.current = setTimeout(() => {
        setIsLoadingReport(false);
      }, 320);
    },
    [activeScanId]
  );

  const setCurrentSection = useCallback(
    (section: DashboardSection) => {
      setCurrentSectionState(section);

      if (
        section !== "scan" &&
        section !== "reports" &&
        !activeScanId &&
        history.length > 0
      ) {
        setActiveScanId(history[0].id);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [activeScanId, history]
  );

  const ensureActiveScan = useCallback(() => {
    if (!activeScanId && history.length > 0) {
      setActiveScanId(history[0].id);
    }
  }, [activeScanId, history]);

  const downloadReport = useCallback(
    (scanId?: string) => {
      const scan =
        history.find((storedScan) => storedScan.id === (scanId ?? activeScanId)) ??
        activeScan;

      if (!scan) {
        showToast("Select a scan to download its report");
        return;
      }

      setIsDownloading(true);
      const name = scan.displayUrl;

      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
      downloadTimerRef.current = setTimeout(() => {
        downloadTextFile(
          `${name.replace(/[^a-z0-9.-]+/gi, "-").toLowerCase()}-storescope-report.md`,
          buildReportMarkdown(scan),
          "text/markdown;charset=utf-8"
        );
        setIsDownloading(false);
        showToast(`Report for ${name} downloaded.`);
      }, 600);
    },
    [history, activeScanId, activeScan, showToast]
  );

  const clearToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const value = useMemo(
    () => ({
      history,
      activeScanId,
      activeScan,
      currentSection,
      hasHydrated,
      isLoadingReport,
      isDownloading,
      toast,
      currentUserId,
      isCloudSyncEnabled,
      showToast,
      saveScan,
      selectScan,
      setCurrentSection,
      downloadReport,
      clearToast,
      ensureActiveScan,
    }),
    [
      history,
      activeScanId,
      activeScan,
      currentSection,
      hasHydrated,
      isLoadingReport,
      isDownloading,
      toast,
      currentUserId,
      isCloudSyncEnabled,
      showToast,
      saveScan,
      selectScan,
      setCurrentSection,
      downloadReport,
      clearToast,
      ensureActiveScan,
    ]
  );

  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}

export function useScan() {
  const ctx = useContext(ScanContext);

  if (!ctx) {
    throw new Error("useScan must be used within ScanProvider");
  }

  return ctx;
}
