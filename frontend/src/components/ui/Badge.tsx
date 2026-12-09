import type { ReactNode } from "react";

type BadgeVariant = "green" | "amber" | "red" | "indigo" | "neutral";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  green: "bg-[#DBF5E8] text-[#176044]",
  amber: "bg-[#FFF0CA] text-[#784509]",
  red: "bg-[#FFE5E8] text-[#9E2C39]",
  indigo: "bg-[#EEEDFF] text-[#4438CA]",
  neutral: "bg-[#F1F3F9] text-[#555B73]",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

