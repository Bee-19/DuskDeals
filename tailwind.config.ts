import type { Config } from "tailwindcss";

// ClosingBite theme - LOCKED (copied from the original app). Do not change.
// Colours come from CSS variables in src/app/globals.css (light + dark).
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: v("paper"), card: v("card"), ink: v("ink"), muted: v("muted"), faint: v("faint"), line: v("line"),
        tint: v("tint"), "tint-2": v("tint-2"),
        brand: { DEFAULT: v("brand"), soft: v("brand-soft"), ink: v("brand-ink") },
        ok: { DEFAULT: v("ok"), soft: v("ok-soft") },
        warn: { DEFAULT: v("warn"), soft: v("warn-soft") },
      },
      fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
      borderRadius: { "3xl": "24px", "4xl": "28px" },
      boxShadow: { card: "0 8px 24px rgba(21,19,15,0.06)", lift: "0 10px 30px rgba(21,19,15,0.12)" },
    },
  },
  plugins: [],
} satisfies Config;
