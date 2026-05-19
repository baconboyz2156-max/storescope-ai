import Link from "next/link";
import { GradientBackground } from "@/components/landing/gradient-background";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type AuthConfirmedPageProps = {
  searchParams: Promise<{
    next?: string;
    status?: string;
  }>;
};

export default async function AuthConfirmedPage({
  searchParams,
}: AuthConfirmedPageProps) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") ? params.next : "/dashboard";
  const status = params.status ?? "confirmed";
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const confirmed = status === "confirmed";

  return (
    <main className="relative min-h-screen overflow-hidden">
      <GradientBackground />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <section className="surface-panel-strong w-full rounded-[32px] p-8 sm:p-10">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
            {confirmed ? "Email confirmed" : "Confirmation issue"}
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#2f241d] sm:text-5xl">
            {confirmed
              ? user
                ? "Your StoreScope workspace is ready."
                : "Your email is confirmed."
              : "That confirmation link did not finish cleanly."}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6f5b4d] sm:text-base">
            {confirmed
              ? user
                ? "You came back from the StoreScope signup email successfully, and your dashboard is ready to open."
                : "Your StoreScope account is confirmed. Sign in to open the workspace."
              : "Try opening the latest StoreScope confirmation email again, or sign in manually if the account was already confirmed."}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={confirmed ? (user ? next : "/login") : "/login"}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#c46b4c] px-5 text-sm font-semibold text-white transition hover:bg-[#b96043]"
            >
              {confirmed ? (user ? "Open dashboard" : "Sign in now") : "Go to sign in"}
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#e5d4c0] bg-[rgba(255,250,244,0.82)] px-5 text-sm font-medium text-[#4f3d31] transition hover:border-[#d8c3aa] hover:bg-[#fffaf3] hover:text-[#2f241d]"
            >
              Back to home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
