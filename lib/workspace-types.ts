export type WorkspaceSettings = {
  weeklyReport: boolean;
  competitorAlerts: boolean;
  productUpdates: boolean;
  marketingEmails: boolean;
};

export const DEFAULT_WORKSPACE_NAME = "StoreScope operator";

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  weeklyReport: true,
  competitorAlerts: true,
  productUpdates: false,
  marketingEmails: false,
};

export type WorkspaceSettingsSnapshot = {
  name: string;
  settings: WorkspaceSettings;
};

export function normalizeWorkspaceName(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : DEFAULT_WORKSPACE_NAME;
}

export function normalizeWorkspaceSettings(
  value?: Partial<WorkspaceSettings> | null
): WorkspaceSettings {
  return {
    weeklyReport:
      typeof value?.weeklyReport === "boolean"
        ? value.weeklyReport
        : DEFAULT_WORKSPACE_SETTINGS.weeklyReport,
    competitorAlerts:
      typeof value?.competitorAlerts === "boolean"
        ? value.competitorAlerts
        : DEFAULT_WORKSPACE_SETTINGS.competitorAlerts,
    productUpdates:
      typeof value?.productUpdates === "boolean"
        ? value.productUpdates
        : DEFAULT_WORKSPACE_SETTINGS.productUpdates,
    marketingEmails:
      typeof value?.marketingEmails === "boolean"
        ? value.marketingEmails
        : DEFAULT_WORKSPACE_SETTINGS.marketingEmails,
  };
}
