import { LandingPage } from "@/components/landing/landing-page";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabaseConfigured = isSupabaseConfigured();
  const supabase = supabaseConfigured ? await createSupabaseServerClient() : null;
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const currentUserName =
    typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  return (
    <LandingPage
      currentUserId={user?.id ?? null}
      currentUserEmail={user?.email ?? null}
      currentUserName={currentUserName}
      supabaseConfigured={supabaseConfigured}
    />
  );
}
