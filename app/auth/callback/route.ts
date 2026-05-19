import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";
  const destination = new URL("/auth/confirmed", url.origin);
  destination.searchParams.set("next", next);

  if (code) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.exchangeCodeForSession(code);
    destination.searchParams.set("status", "confirmed");
  } else {
    destination.searchParams.set("status", "missing_code");
  }

  return NextResponse.redirect(destination);
}
