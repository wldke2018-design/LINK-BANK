import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          900: "#080B12",
          800: "#0F172A",
        },
        alabaster: "#F7F8FA",
        emerald: "#00D084",
        gold: "#E5B869",
        ink: "#0F172A",
        steel: "#475569",
        subtle: "#94A3B8",
        border: "#E2E8F0",
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      fontVariationSettings: {},
      animation: {
        "pulse-emerald": "pulse-emerald 2s infinite",
        "marquee": "marquee 30s linear infinite",
        "ripple": "ripple 0.6s ease-out",
      },
      keyframes: {
        "pulse-emerald": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(0, 208, 132, 0.6)" },
          "50%": { boxShadow: "0 0 0 8px rgba(0, 208, 132, 0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        ripple: {
          "0%": { transform: "scale(0)", opacity: "1" },
          "100%": { transform: "scale(2)", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;