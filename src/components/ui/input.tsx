"use client";

import * as React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-ink placeholder-steel/60 focus:outline-none focus:ring-2 focus:ring-emerald focus:border-transparent transition-all disabled:bg-obsidian/5 disabled:text-steel",
        className
      )}
      {...props}
    />
  );
}

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}