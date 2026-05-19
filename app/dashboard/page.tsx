import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const currentUserName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  return (
    <LandingPage
      forceWorkspace
      currentUserId={user.id}
      currentUserEmail={user.email ?? null}
      currentUserName={currentUserName}
      supabaseConfigured
    />
  );
}
