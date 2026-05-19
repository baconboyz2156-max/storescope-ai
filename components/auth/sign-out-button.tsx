"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import {
  Button,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type SignOutButtonProps = {
  redirectTo?: string;
  label?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
} & Omit<ButtonProps, "size" | "variant">;

export function SignOutButton({
  redirectTo = "/",
  label = "Sign out",
  size = "sm",
  variant = "secondary",
  ...props
}: SignOutButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function onSignOut() {
    setIsLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      await supabase?.auth.signOut();
      router.push(redirectTo);
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      size={size}
      variant={variant}
      onClick={onSignOut}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      {label}
    </Button>
  );
}
