/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        // Unified Rocketo Brand Colors
        primary: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
        },
        secondary: {
          50: "#faf5ff",
          100: "#f3e8ff",
          200: "#e9d5ff",
          300: "#d8b4fe",
          400: "#c084fc",
          500: "#a855f7",
          600: "#9333ea",
          700: "#7c3aed",
          800: "#6b21a8",
          900: "#581c87",
        },
        accent: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
        },
        // Signature neon colors
        neon: {
          cyan: "#00f5ff",
          pink: "#ff10f0",
          green: "#00ff88",
          purple: "#8b5cf6",
          orange: "#ff8c00",
        },
        // Dark theme colors
        dark: {
          bg: "#0b0b0b",
          surface: "#111111",
          elevated: "#1a1a1a",
          hover: "#222222",
          border: "#333333",
          subtle: "#1a1a1a",
        },
        // Status colors
        success: {
          500: "#00ff88",
        },
        warning: {
          500: "#ff8c00",
        },
        error: {
          500: "#ff4757",
        },
        info: {
          500: "#0ea5e9",
        }
      },
    },
  },
  plugins: [],
};
