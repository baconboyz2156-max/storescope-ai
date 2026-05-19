"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import {
  BarChart3,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type Mode = "signin" | "signup";

const authBenefits = [
  "Saved scan library",
  "AI fix workspace",
  "Competitor snapshots",
  "Operator-ready exports",
];

export function AuthPanel() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setStatus("Supabase auth is not configured yet.");
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          throw error;
        }

        router.push("/dashboard");
        router.refresh();
        return;
      }

      const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: redirectTo,
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      setStatus(
        "Account created. Check your inbox for the StoreScope confirmation email, then come back to open your dashboard."
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Authentication failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,1.08fr)_440px]">
      <section className="surface-panel-strong rounded-[32px] p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-4">
          <BrandLogo variant="full" className="h-[132px] w-[252px]" priority />
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#f4dfd3] px-3 py-1 text-xs font-medium text-[#b56649] ring-1 ring-[#e4c3b3]">
            Account workspace
          </div>
        </div>

        <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-[#2f241d] sm:text-5xl">
          Keep every scan, fix list, and report inside one operator workspace.
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6f5b4d] sm:text-base">
          Sign in to StoreScope AI so your dashboard, saved reports, and future
          monitoring flows feel like one polished growth operating system.
        </p>

        <div className="mt-6 rounded-[28px] border border-[#eadcc8] bg-[rgba(255,255,255,0.56)] p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f3e0d4]">
              <ShieldCheck className="h-5 w-5 text-[#b56649]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#2f241d]">
                Real auth, still no Shopify OAuth friction
              </h2>
              <p className="mt-2 text-sm leading-7 text-[#6f5b4d]">
                StoreScope only needs an account for your workspace. The actual
                store analysis still starts from a public storefront URL, not a
                heavy installation flow.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {authBenefits.map((benefit, index) => (
            <div
              key={benefit}
              className="surface-panel rounded-[24px] p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#fff7ef] text-[#b56649]">
                  {index % 2 === 0 ? (
                    <Sparkles className="h-4 w-4" />
                  ) : (
                    <BarChart3 className="h-4 w-4" />
                  )}
                </div>
                <span className="text-sm font-semibold text-[#2f241d]">
                  {benefit}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="surface-panel rounded-[32px] p-6 sm:p-8">
        <div className="flex gap-2 rounded-full bg-[rgba(255,255,255,0.8)] p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === "signin"
                ? "bg-[#c46b4c] text-white shadow-[0_12px_28px_-18px_rgba(164,97,68,0.45)]"
                : "text-[#7b6758] hover:text-[#2f241d]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === "signup"
                ? "bg-[#c46b4c] text-white shadow-[0_12px_28px_-18px_rgba(164,97,68,0.45)]"
                : "text-[#7b6758] hover:text-[#2f241d]"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          {mode === "signup" ? (
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-[#2f241d]">
                Operator name
              </span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="w-full rounded-xl border border-[#e5d4c0] bg-[rgba(255,255,255,0.82)] px-4 py-3 text-sm text-[#2f241d] placeholder:text-[#9a8474] outline-none transition focus:border-[#cf7c59]/40 focus:ring-4 focus:ring-[#cf7c59]/10"
                placeholder="Jamie Store Owner"
              />
            </label>
          ) : null}

          <label className="grid gap-2">
            <span className="text-sm font-semibold text-[#2f241d]">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[#e5d4c0] bg-[rgba(255,255,255,0.82)] px-4 py-3 text-sm text-[#2f241d] placeholder:text-[#9a8474] outline-none transition focus:border-[#cf7c59]/40 focus:ring-4 focus:ring-[#cf7c59]/10"
              placeholder="you@brand.com"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-semibold text-[#2f241d]">
              Password
            </span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-[#e5d4c0] bg-[rgba(255,255,255,0.82)] px-4 py-3 text-sm text-[#2f241d] placeholder:text-[#9a8474] outline-none transition focus:border-[#cf7c59]/40 focus:ring-4 focus:ring-[#cf7c59]/10"
              placeholder="Minimum 8 characters"
            />
          </label>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            fullWidth
            className="mt-2"
            disabled={isLoading}
          >
            {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            {mode === "signin" ? "Open dashboard" : "Create account"}
          </Button>
        </form>

        {status ? (
          <div className="mt-4 rounded-2xl border border-[#eadcc8] bg-[rgba(255,255,255,0.68)] px-4 py-3 text-sm leading-6 text-[#6f5b4d]">
            {status}
          </div>
        ) : null}

        <p className="mt-6 text-sm leading-7 text-[#7b6758]">
          Want to keep exploring first? Return to the{" "}
          <Link href="/" className="font-semibold text-[#b56649]">
            StoreScope homepage
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
