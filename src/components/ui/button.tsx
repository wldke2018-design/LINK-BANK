"use client";

import * as React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "emerald" | "gold" | "ghost" | "outline" | "destructive";
  size?: "sm" | "md" | "lg";
}

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "emerald", size = "md", ...props }, ref) => {
    const variants = {
      emerald: "bg-emerald text-white hover:bg-emerald/90 shadow-sm shadow-emerald/20",
      gold: "bg-gold text-obsidian hover:bg-gold/90 shadow-sm",
      ghost: "bg-transparent text-steel hover:bg-obsidian/5",
      outline: "border border-border text-ink hover:bg-obsidian/5",
      destructive: "bg-alert text-white hover:bg-alert/90",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base",
    };

    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };