export type ScanStatus = "complete" | "in_progress" | "archived";

export type DashboardSection =
  | "overview"
  | "scan"
  | "fixes"
  | "competitors"
  | "reports"
  | "settings";

export type ScanRecord = {
  id: string;
  storeUrl: string;
  displayUrl: string;
  score: number;
  scannedAt: string;
  status: ScanStatus;
  pagesAnalyzed: number;
  issuesFound: number;
  estimatedRevenueRisk: number;
};

export type FixCardType =
  | "headline"
  | "cta"
  | "description"
  | "trust"
  | "mobile";

export type AiFixCard = {
  type: FixCardType;
  label: string;
  before?: string;
  after: string;
  note?: string;
};
