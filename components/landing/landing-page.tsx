"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  formatStoreUrl,
  getScanDurationMs,
  type ScanPhase,
} from "@/lib/scan-mock-data";
import { DashboardLayout } from "@/components/scan/dashboard-layout";
import { ResultsDashboard } from "@/components/scan/results-dashboard";
import { ScanProvider, useScan } from "@/components/scan/scan-provider";
import { ScanningOverlay } from "@/components/scan/scanning-overlay";
import { CTA } from "./cta";
import { Faq } from "./faq";
import { Features } from "./features";
import { Footer } from "./footer";
import { GradientBackground } from "./gradient-background";
import { Hero } from "./hero";
import { HowItWorks } from "./how-it-works";
import { Navbar } from "./navbar";
import { PricingPreview } from "./pricing-preview";
import { Stats } from "./stats";

type LandingPageProps = {
  currentUserId?: string | null;
  currentUserEmail?: string | null;
  currentUserName?: string | null;
  supabaseConfigured?: boolean;
  forceWorkspace?: boolean;
};

function LandingPageContent({
  currentUserEmail = null,
  currentUserName = null,
  supabaseConfigured = false,
  forceWorkspace = false,
}: LandingPageProps) {
  const [phase, setPhase] = useState<ScanPhase>(forceWorkspace ? "results" : "landing");
  const [storeUrl, setStoreUrl] = useState("");
  const [scanDuration] = useState(() => getScanDurationMs());
  const { hasHydrated, history, saveScan, setCurrentSection } = useScan();
  const hasWorkspace = history.length > 0;
  const shouldRestoreWorkspace =
    !forceWorkspace && phase === "landing" && hasHydrated && hasWorkspace;

  const displayUrl = useMemo(
    () => (storeUrl ? formatStoreUrl(storeUrl) : ""),
    [storeUrl]
  );

  const handleStartScan = useCallback((url: string) => {
    setStoreUrl(url);
    setPhase("scanning");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleScanComplete = useCallback(() => {
    if (storeUrl) saveScan(storeUrl);
    setPhase("results");
  }, [storeUrl, saveScan]);

  const handleNewScan = useCallback(() => {
    setPhase("results");
    setStoreUrl("");
    setCurrentSection("scan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [setCurrentSection]);

  const handleOpenWorkspace = useCallback(() => {
    setPhase("results");
    setCurrentSection(hasWorkspace ? "overview" : "scan");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [hasWorkspace, setCurrentSection]);

  const handleBrandClick = useCallback(() => {
    if (forceWorkspace) {
      setCurrentSection(hasWorkspace ? "overview" : "scan");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (phase === "results" || shouldRestoreWorkspace) {
      setCurrentSection(hasWorkspace ? "overview" : "scan");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" });
  }, [forceWorkspace, phase, shouldRestoreWorkspace, hasWorkspace, setCurrentSection]);

  const inDashboard = forceWorkspace || phase === "results" || shouldRestoreWorkspace;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <GradientBackground />
      <Navbar
        onNewScan={inDashboard ? handleNewScan : undefined}
        onBrandClick={handleBrandClick}
        onOpenWorkspace={!inDashboard ? handleOpenWorkspace : undefined}
        hasWorkspace={!inDashboard && hasWorkspace}
        currentUserEmail={currentUserEmail}
        currentUserName={currentUserName}
        supabaseConfigured={supabaseConfigured}
      />

      <AnimatePresence>
        {phase === "scanning" && (
          <ScanningOverlay
            key="scanning"
            storeUrl={storeUrl}
            displayUrl={displayUrl}
            durationMs={scanDuration}
            onComplete={handleScanComplete}
          />
        )}
      </AnimatePresence>

      <main>
        {inDashboard ? (
          <DashboardLayout onNewScan={handleNewScan}>
            <ResultsDashboard
              onStartScan={handleStartScan}
              currentUserEmail={currentUserEmail}
              currentUserName={currentUserName}
            />
          </DashboardLayout>
        ) : (
          <>
            <Hero onStartScan={handleStartScan} />
            <HowItWorks />
            <Features />
            <Stats />
            <PricingPreview />
            <Faq />
            <CTA />
          </>
        )}
      </main>

      {!inDashboard && <Footer />}
    </div>
  );
}

export function LandingPage(props: LandingPageProps) {
  return (
    <ScanProvider
      currentUserId={props.currentUserId}
      supabaseConfigured={props.supabaseConfigured}
    >
      <LandingPageContent {...props} />
    </ScanProvider>
  );
}
