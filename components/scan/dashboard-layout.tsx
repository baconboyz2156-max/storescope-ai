"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { ScanHistorySidebar } from "./scan-history-sidebar";
import { Toast } from "./toast";
import { useScan } from "./scan-provider";
import { Button } from "@/components/ui/button";

type DashboardLayoutProps = {
  children: React.ReactNode;
  onNewScan: () => void;
};

export function DashboardLayout({ children, onNewScan }: DashboardLayoutProps) {
  const { toast, clearToast, ensureActiveScan } = useScan();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    ensureActiveScan();
  }, [ensureActiveScan]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <motion.div
      className="relative min-h-[calc(100vh-4rem)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <Toast message={toast} onDismiss={clearToast} />

      <div className="fixed bottom-6 left-4 z-40 lg:hidden">
        <Button
          variant="secondary"
          size="lg"
          className="h-12 w-12 rounded-full p-0 shadow-[0_18px_40px_-20px_rgba(128,86,55,0.4)]"
          onClick={() => setMobileOpen(true)}
          aria-label="Open scan history"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              className="fixed inset-0 z-50 bg-[#3c2c22]/35 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu overlay"
            />
            <motion.div
              className="fixed inset-y-0 left-0 z-50 w-[min(100%,300px)] shadow-2xl lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 340 }}
            >
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-2 top-2 z-10"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </Button>
              <ScanHistorySidebar
                onNewScan={() => {
                  setMobileOpen(false);
                  onNewScan();
                }}
                onNavigate={() => setMobileOpen(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1520px] gap-6 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <div className="hidden w-[300px] shrink-0 lg:block">
          <div className="sticky top-24">
            <ScanHistorySidebar onNewScan={onNewScan} />
          </div>
        </div>

        <main className="min-w-0 flex flex-1 justify-center">{children}</main>
      </div>
    </motion.div>
  );
}
