import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Button, type ButtonProps } from "./button";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: ButtonProps["variant"];
  };
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <motion.div
      className="surface-panel flex flex-col items-center justify-center rounded-[28px] border-dashed px-6 py-14 text-center"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(255,255,255,0.62)] ring-1 ring-[#ebdcc8]">
        <Icon className="h-7 w-7 text-[#a27f64]" strokeWidth={1.5} />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-[#2f241d]">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#7b6758]">
        {description}
      </p>
      {action && (
        <Button
          variant={action.variant ?? "accent"}
          className="mt-6"
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </motion.div>
  );
}
