"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/brand-logo";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
  { label: "Coverage", href: "#stats" },
];

type NavbarProps = {
  onNewScan?: () => void;
  onBrandClick?: () => void;
  onOpenWorkspace?: () => void;
  hasWorkspace?: boolean;
  currentUserEmail?: string | null;
  currentUserName?: string | null;
  supabaseConfigured?: boolean;
};

function NavActionLink({
  href,
  tone = "secondary",
  children,
}: {
  href: string;
  tone?: "secondary" | "ghost";
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-8 items-center justify-center rounded-xl text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cf7c59]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6efe6]",
        tone === "secondary"
          ? "border border-[#e5d4c0] bg-[rgba(255,250,244,0.82)] px-3 text-[#4f3d31] hover:border-[#d8c3aa] hover:bg-[#fffaf3] hover:text-[#2f241d]"
          : "px-2 text-[#7b6758] hover:text-[#2f241d]"
      )}
    >
      {children}
    </Link>
  );
}

export function Navbar({
  onNewScan,
  onBrandClick,
  onOpenWorkspace,
  hasWorkspace = false,
  currentUserEmail = null,
  currentUserName = null,
  supabaseConfigured = false,
}: NavbarProps) {
  const accountLabel = currentUserName?.trim() || currentUserEmail;

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 border-b border-[#eadbc7] bg-[rgba(255,249,242,0.84)] backdrop-blur-xl"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => {
            if (onBrandClick) {
              onBrandClick();
            }
          }}
          className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#cf7c59]/60"
        >
          <BrandLogo className="h-9 w-9" priority />
          <span className="text-sm font-semibold tracking-tight text-[#2f241d]">
            StoreScope<span className="text-[#b56a4d]"> AI</span>
          </span>
        </button>

        {!onNewScan && (
          <div className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-md px-1 py-0.5 text-sm text-[#7b6758] transition-colors hover:text-[#2f241d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cf7c59]/60"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {onNewScan ? (
            <>
              {accountLabel ? (
                <div className="hidden max-w-[220px] items-center rounded-xl border border-[#e7d6c2] bg-[rgba(255,255,255,0.58)] px-3 py-1.5 text-xs text-[#6f5b4d] lg:flex">
                  <span className="truncate">{accountLabel}</span>
                </div>
              ) : null}
              {currentUserEmail ? <SignOutButton size="sm" variant="secondary" /> : null}
              <Button variant="primary" size="sm" onClick={onNewScan}>
                New scan
              </Button>
            </>
          ) : (
            <>
              {supabaseConfigured ? (
                currentUserEmail ? (
                  <NavActionLink href="/dashboard">Dashboard</NavActionLink>
                ) : (
                  <NavActionLink href="/login" tone="ghost">
                    Sign in
                  </NavActionLink>
                )
              ) : null}
              {hasWorkspace && onOpenWorkspace ? (
                <Button variant="secondary" size="sm" onClick={onOpenWorkspace}>
                  Open workspace
                </Button>
              ) : null}
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  document
                    .getElementById("hero")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Start free scan
              </Button>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
