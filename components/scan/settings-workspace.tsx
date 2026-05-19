"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  Mail,
  MonitorCog,
  Rocket,
  ScanSearch,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  getCloudSyncFallbackMessage,
  loadWorkspaceSettings,
  persistWorkspaceSettings,
} from "@/lib/supabase/workspace";
import {
  normalizeWorkspaceName,
  normalizeWorkspaceSettings,
  type WorkspaceSettings,
} from "@/lib/workspace-types";
import { useScan } from "./scan-provider";

const SETTINGS_KEY = "storescope-settings-v1";

function getSettingsStorageKey(currentUserId?: string | null) {
  return currentUserId ? `${SETTINGS_KEY}:${currentUserId}` : SETTINGS_KEY;
}

function readPersistedSettings(
  storageKey: string,
  currentUserName?: string | null
) {
  if (typeof window === "undefined") {
    return {
      name: normalizeWorkspaceName(currentUserName),
      settings: normalizeWorkspaceSettings(),
    };
  }

  try {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return {
        name: normalizeWorkspaceName(currentUserName),
        settings: normalizeWorkspaceSettings(),
      };
    }

    const parsed = JSON.parse(raw) as Partial<WorkspaceSettings> & { name?: string };

    return {
      name: normalizeWorkspaceName(parsed.name ?? currentUserName),
      settings: normalizeWorkspaceSettings(parsed),
    };
  } catch {
    window.localStorage.removeItem(storageKey);

    return {
      name: normalizeWorkspaceName(currentUserName),
      settings: normalizeWorkspaceSettings(),
    };
  }
}

const roadmap = [
  {
    title: "Shopify one-click publishing",
    desc: "Push approved copy ideas straight into a storefront workflow.",
    status: "In progress",
    accent: "text-[#b56649]",
    bg: "bg-[#f3e0d4]",
  },
  {
    title: "Real-time store monitoring",
    desc: "Track score drops and competitor movement without rerunning manual scans.",
    status: "In progress",
    accent: "text-[#b78345]",
    bg: "bg-[#f4e5cf]",
  },
  {
    title: "Email digest and alerts",
    desc: "Send weekly workspace summaries and watchlist changes to operators.",
    status: "Planned",
    accent: "text-[#6f875e]",
    bg: "bg-[#e4eddc]",
  },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    features: [
      "3 scans/month",
      "Basic AI report",
      "7-day history",
    ],
  },
  {
    name: "Pro",
    price: "$49",
    features: [
      "Unlimited scans",
      "Competitor intelligence",
      "AI auto-fix suggestions",
      "History and comparison",
    ],
    featured: true,
  },
  {
    name: "Agency",
    price: "$149",
    features: [
      "Multi-store monitoring",
      "Team collaboration",
      "White-label exports",
      "Custom integrations",
    ],
  },
];

export function SettingsWorkspace({
  historyCount,
  currentUserEmail = null,
  currentUserName = null,
}: {
  historyCount: number;
  currentUserEmail?: string | null;
  currentUserName?: string | null;
}) {
  const { currentUserId, isCloudSyncEnabled, showToast } = useScan();
  const [name, setName] = useState(normalizeWorkspaceName(currentUserName));
  const [settings, setSettings] = useState<WorkspaceSettings>(
    normalizeWorkspaceSettings()
  );
  const [loaded, setLoaded] = useState(false);
  const migratedLegacySettingsRef = useRef(false);
  const hasWarnedAboutCloudSyncRef = useRef(false);

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      const storageKey = getSettingsStorageKey(currentUserId);
      const persisted = readPersistedSettings(storageKey, currentUserName);
      const shouldMigrateLegacySettings =
        Boolean(currentUserId) && !window.localStorage.getItem(storageKey);

      if (shouldMigrateLegacySettings) {
        const legacySettings = readPersistedSettings(SETTINGS_KEY, currentUserName);
        const hasLegacySettings =
          legacySettings.name !== normalizeWorkspaceName(currentUserName) ||
          JSON.stringify(legacySettings.settings) !==
            JSON.stringify(normalizeWorkspaceSettings());

        if (hasLegacySettings) {
          migratedLegacySettingsRef.current = true;
          setName(legacySettings.name);
          setSettings(legacySettings.settings);
          setLoaded(true);
          return;
        }
      }

      setName(persisted.name);
      setSettings(persisted.settings);
      setLoaded(true);
    }, 0);

    return () => clearTimeout(hydrateTimer);
  }, [currentUserId, currentUserName]);

  useEffect(() => {
    hasWarnedAboutCloudSyncRef.current = false;
  }, [currentUserId, isCloudSyncEnabled]);

  useEffect(() => {
    if (!loaded || !isCloudSyncEnabled || !currentUserId) {
      return;
    }

    const userId = currentUserId;
    let cancelled = false;

    async function syncWorkspaceSettings() {
      try {
        const cloudSettings = await loadWorkspaceSettings(userId);

        if (cancelled || !cloudSettings) {
          return;
        }

        setName(cloudSettings.name);
        setSettings(cloudSettings.settings);
      } catch (error) {
        console.error("Failed to sync StoreScope workspace settings.", error);
      }
    }

    void syncWorkspaceSettings();

    return () => {
      cancelled = true;
    };
  }, [currentUserId, isCloudSyncEnabled, loaded]);

  const enabledCount = useMemo(() => {
    return Object.values(settings).filter(Boolean).length;
  }, [settings]);

  const handleSave = async () => {
    const snapshot = {
      name: normalizeWorkspaceName(name),
      settings: normalizeWorkspaceSettings(settings),
    };

    setName(snapshot.name);
    setSettings(snapshot.settings);
    window.localStorage.setItem(
      getSettingsStorageKey(currentUserId),
      JSON.stringify({
        name: snapshot.name,
        ...snapshot.settings,
      })
    );

    if (currentUserId && migratedLegacySettingsRef.current) {
      window.localStorage.removeItem(SETTINGS_KEY);
      migratedLegacySettingsRef.current = false;
    }

    if (isCloudSyncEnabled && currentUserId) {
      try {
        await persistWorkspaceSettings(currentUserId, snapshot);
        showToast("Workspace settings synced.");
        return;
      } catch (error) {
        console.error("Failed to save StoreScope workspace settings.", error);

        if (!hasWarnedAboutCloudSyncRef.current) {
          hasWarnedAboutCloudSyncRef.current = true;
          showToast(getCloudSyncFallbackMessage({ subject: "settings", error }));
          return;
        }
      }
    }

    showToast("Workspace settings saved.");
  };

  const toggle = (key: keyof WorkspaceSettings) => {
    setSettings((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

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
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                Settings
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-[#2f241d]">
                Workspace preferences and rollout controls
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6f5b4d]">
                Manage notifications, account identity, roadmap visibility, and
                plan controls from one StoreScope workspace.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <SummaryPill
                icon={ScanSearch}
                label="Saved scans"
                value={String(historyCount)}
              />
              <SummaryPill
                icon={Bell}
                label="Alerts enabled"
                value={String(enabledCount)}
              />
              <SummaryPill
                icon={Sparkles}
                label="Account"
                value={
                  currentUserEmail
                    ? "Connected"
                    : loaded
                      ? "Local mode"
                      : "Loading"
                }
              />
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-6">
            <div className="surface-panel rounded-[28px] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f3e0d4]">
                  <UserCircle2 className="h-6 w-6 text-[#b56649]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold text-[#2f241d]">
                    Workspace identity
                  </h2>
                  <p className="mt-1 text-sm text-[#7b6758]">
                    Keep a visible owner name on this workspace so saved scans
                    and reports feel tied to the right operator.
                  </p>

                  <label className="mt-5 block text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                    Display name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#e5d4c0] bg-[rgba(255,255,255,0.72)] px-4 py-3 text-sm text-[#2f241d] placeholder:text-[#9a8474] focus:border-[#cf7c59]/40 focus:outline-none"
                    placeholder="StoreScope operator"
                  />

                  <div className="mt-4 rounded-2xl border border-[#eadcc8] bg-[rgba(255,255,255,0.58)] px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
                      Account
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#2f241d]">
                      {currentUserEmail ?? "Not signed in"}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[#6f5b4d]">
                      {currentUserEmail
                        ? "This workspace is connected to your StoreScope account, so login and saved dashboard access are ready."
                        : "This workspace is still running in local mode, so settings stay on this device until you sign in."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="surface-panel rounded-[28px] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f4e5cf]">
                  <Mail className="h-5 w-5 text-[#b78345]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#2f241d]">
                    Notifications
                  </h2>
                  <p className="text-sm text-[#7b6758]">
                    Choose which StoreScope updates should reach your inbox.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <ToggleRow
                  label="Weekly Performance Report"
                  detail="Summary of store scores and notable movement."
                  enabled={settings.weeklyReport}
                  onToggle={() => toggle("weeklyReport")}
                />
                <ToggleRow
                  label="Competitor Alerts"
                  detail="Get notified when benchmark movement creates an opening."
                  enabled={settings.competitorAlerts}
                  onToggle={() => toggle("competitorAlerts")}
                />
                <ToggleRow
                  label="Product Updates"
                  detail="New StoreScope capabilities and release notes."
                  enabled={settings.productUpdates}
                  onToggle={() => toggle("productUpdates")}
                />
                <ToggleRow
                  label="Marketing Emails"
                  detail="Tips, case studies, and launch announcements."
                  enabled={settings.marketingEmails}
                  onToggle={() => toggle("marketingEmails")}
                />
              </div>

              <Button variant="accent" className="mt-5" onClick={handleSave}>
                <CheckCircle2 className="h-4 w-4" />
                Save preferences
              </Button>
            </div>
          </section>

          <section className="space-y-6">
            <div className="surface-panel rounded-[28px] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e4eddc]">
                  <Rocket className="h-5 w-5 text-[#6f875e]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#2f241d]">
                    Roadmap carryover
                  </h2>
                  <p className="text-sm text-[#7b6758]">
                    Product areas planned for deeper StoreScope workflows.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {roadmap.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#eadcc8] bg-[rgba(255,255,255,0.58)] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#2f241d]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-[#6f5b4d]">
                          {item.desc}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${item.bg} ${item.accent}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-panel rounded-[28px] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3e0d4]">
                  <MonitorCog className="h-5 w-5 text-[#b56649]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#2f241d]">
                    Plan packaging
                  </h2>
                  <p className="text-sm text-[#7b6758]">
                    Current plan shapes for operators and agencies.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {plans.map((plan) => (
                  <div
                    key={plan.name}
                    className={`rounded-2xl border bg-[rgba(255,255,255,0.58)] p-4 ${
                      plan.featured
                        ? "border-[#d7b79f] ring-1 ring-[#cf7c59]/15"
                        : "border-[#eadcc8]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#2f241d]">
                          {plan.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#8d7767]">
                          {plan.price}/mo
                        </p>
                      </div>
                      {plan.featured ? (
                        <span className="rounded-full bg-[#f3e0d4] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b56649]">
                          Best fit
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {plan.features.map((feature) => (
                        <span
                          key={feature}
                          className="rounded-full bg-[#f7efe5] px-2.5 py-1 text-[11px] text-[#6f5b4d]"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}

function SummaryPill({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof ScanSearch;
  label: string;
  value: string;
}) {
  return (
    <div className="surface-panel-soft rounded-[24px] px-4 py-4">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
        <Icon className="h-4 w-4 text-[#b56649]" />
        {label}
      </div>
      <div className="mt-3 text-lg font-semibold text-[#2f241d]">{value}</div>
    </div>
  );
}

function ToggleRow({
  label,
  detail,
  enabled,
  onToggle,
}: {
  label: string;
  detail: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#eadcc8] bg-[rgba(255,255,255,0.58)] px-4 py-4">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-[#2f241d]">{label}</div>
        <div className="mt-1 text-sm leading-6 text-[#6f5b4d]">{detail}</div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={enabled}
        className={`relative mt-1 h-7 w-12 rounded-full transition ${
          enabled ? "bg-[#c46b4c]" : "bg-[#ddcdbb]"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
