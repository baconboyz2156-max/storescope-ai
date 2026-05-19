import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth/auth-panel";
import { GradientBackground } from "@/components/landing/gradient-background";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="relative min-h-screen overflow-hidden">
        <GradientBackground />
        <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <section className="surface-panel-strong w-full rounded-[32px] p-8 text-center sm:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8d7767]">
              Supabase setup needed
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#2f241d]">
              Auth is not configured yet.
            </h1>
            <p className="mt-4 text-sm leading-7 text-[#6f5b4d]">
              Add your Supabase keys to <span className="font-semibold text-[#2f241d]">.env.local</span>
              {" "}and StoreScope will unlock the real login flow.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-[#e5d4c0] bg-[rgba(255,250,244,0.82)] px-5 text-sm font-medium text-[#4f3d31] transition hover:border-[#d8c3aa] hover:bg-[#fffaf3] hover:text-[#2f241d]"
            >
              Back to home
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <GradientBackground />
      <div className="relative z-10 mx-auto flex min-h-screen items-center px-4 py-16 sm:px-6 lg:px-8">
        <AuthPanel />
      </div>
    </main>
  );
}
