"use client";

import * as React from "react";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "emerald" | "gold" | "steel" | "transit" | "alert" | "obsidian";
}

export function Badge({ className, variant = "emerald", ...props }: BadgeProps) {
  const variants = {
    emerald: "bg-emerald/10 text-emerald border border-emerald/20",
    gold: "bg-gold/15 text-obsidian/80 border border-gold/30",
    steel: "bg-steel/10 text-steel border border-steel/20",
    transit: "bg-transit/10 text-amber-800 border border-amber-200",
    alert: "bg-alert/10 text-alert border border-alert/20",
    obsidian: "bg-obsidian text-white border border-obsidian/40",
  };
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}