"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Liquid } from "./liquid-gradient";
import type { Colors } from "./liquid-gradient";

const CTA_COLORS: Colors = {
  color1: "var(--chart-6)",
  color2: "var(--action-hover)",
  color3: "var(--color-orange)",
  color4: "var(--chart-6)",
  color5: "var(--color-espresso)",
  color6: "var(--chart-6)",
  color7: "var(--color-orange)",
  color8: "var(--chart-6)",
  color9: "var(--color-orange)",
  color10: "var(--chart-6)",
  color11: "var(--color-espresso)",
  color12: "var(--chart-6)",
  color13: "var(--color-orange)",
  color14: "var(--chart-6)",
  color15: "var(--color-espresso)",
  color16: "var(--color-orange)",
  color17: "var(--color-espresso)",
};

type LiquidGradientButtonProps = {
  children: ReactNode;
  className?: string;
};

/** Visual button surface intended to live inside a Link or button. */
export function LiquidGradientButton({
  children,
  className,
}: LiquidGradientButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span
      className={cn(
        "group relative isolate flex h-10 items-center justify-center overflow-visible rounded-xl px-4 text-sm font-semibold text-action-foreground",
        className,
      )}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      <span className="pointer-events-none absolute inset-x-[-6%] top-[12%] -z-20 h-[115%] overflow-hidden rounded-xl opacity-45 blur-xl transition-opacity group-hover:opacity-75">
        <Liquid isHovered={isHovered} colors={CTA_COLORS} />
      </span>
      <span className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-xl border border-accent/75 bg-action shadow-sm">
        <Liquid isHovered={isHovered} colors={CTA_COLORS} />
        <span className="absolute inset-px rounded-[11px] border border-brand-off-white/15" />
        <span className="absolute inset-x-[18%] top-0 h-px bg-brand-off-white/80 blur-[1px]" />
      </span>
      <span className="relative z-10 whitespace-nowrap drop-shadow-sm transition-transform duration-300 group-hover:scale-[1.02]">
        {children}
      </span>
    </span>
  );
}

export default LiquidGradientButton;
