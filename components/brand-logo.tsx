import Image from "next/image";
import { cn } from "@/lib/cn";

type BrandLogoProps = {
  variant?: "mark" | "full";
  className?: string;
  priority?: boolean;
};

const variantConfig = {
  mark: {
    container:
      "h-10 w-10 overflow-hidden rounded-xl border border-[#eadcc8] bg-white shadow-[0_14px_30px_-18px_rgba(164,97,68,0.34)]",
    sizes: "40px",
    objectFit: "cover" as const,
    objectPosition: "50% 28%",
    alt: "StoreScope AI logo mark",
  },
  full: {
    container: "h-[118px] w-[240px]",
    sizes: "240px",
    objectFit: "contain" as const,
    objectPosition: "center",
    alt: "StoreScope AI logo",
  },
} as const;

export function BrandLogo({
  variant = "mark",
  className,
  priority = false,
}: BrandLogoProps) {
  const config = variantConfig[variant];

  return (
    <div className={cn("relative shrink-0", config.container, className)}>
      <Image
        src="/storescope-logo.png"
        alt={config.alt}
        fill
        priority={priority}
        sizes={config.sizes}
        className="select-none"
        style={{
          objectFit: config.objectFit,
          objectPosition: config.objectPosition,
        }}
      />
    </div>
  );
}
