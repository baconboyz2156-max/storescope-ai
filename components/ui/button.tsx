import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary:
    "bg-[#c46b4c] text-white shadow-[0_14px_36px_-18px_rgba(164,97,68,0.55)] hover:bg-[#b96043] active:bg-[#a5553b]",
  secondary:
    "border border-[#e5d4c0] bg-[rgba(255,250,244,0.82)] text-[#4f3d31] hover:border-[#d8c3aa] hover:bg-[#fffaf3] hover:text-[#2f241d]",
  accent:
    "bg-gradient-to-r from-[#c46b4c] via-[#cf7c59] to-[#d9a15d] text-white shadow-[0_16px_40px_-18px_rgba(164,97,68,0.48)] hover:brightness-[1.03]",
  ghost:
    "text-[#7a6557] hover:bg-[#f3e6d8] hover:text-[#2f241d]",
  danger:
    "border border-[#efc1b1] bg-[#fff2ed] text-[#b35c46] hover:bg-[#fbe2d9] hover:text-[#974b37]",
} as const;

const sizes = {
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-5 text-sm",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "secondary",
      size = "md",
      fullWidth,
      type = "button",
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-xl font-medium transition-all duration-200",
          "select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cf7c59]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6efe6]",
          "active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
