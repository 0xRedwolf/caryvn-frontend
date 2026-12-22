import type { Config } from "tailwindcss";

// Note: Tailwind v4 reads design tokens from `@theme` in src/app/globals.css.
// This file mirrors those tokens for editor tooling and any legacy consumers.
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2563eb",
          hover: "#1d4ed8",
          soft: "#dbeafe",
        },
        surface: {
          dark: "#ffffff",
          darker: "#ffffff",
        },
        background: {
          light: "#f8fafc",
          dark: "#f8fafc",
        },
        border: {
          dark: "#e2e8f0",
          light: "#e2e8f0",
        },
        "text-secondary": "#64748b",
      },
      fontFamily: {
        display: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
