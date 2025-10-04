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
        // Dark theme base colors
        dark: {
          bg: "#0a0a0a",
          surface: "#111111",
          "surface-elevated": "#1a1a1a",
          border: "#2a2a2a",
          "border-subtle": "#1a1a1a",
        },
        // Cosmic/Neon theme colors
        cosmic: {
          primary: "#00f5ff", // Neon cyan
          secondary: "#ff10f0", // Neon pink
          accent: "#39ff14", // Neon green
          purple: "#bf00ff", // Neon purple
          orange: "#ff8c00", // Neon orange
        },
        // Gradient variants
        gradient: {
          "cosmic-primary": "linear-gradient(135deg, #00f5ff 0%, #ff10f0 100%)",
          "cosmic-secondary":
            "linear-gradient(135deg, #39ff14 0%, #bf00ff 100%)",
          "cosmic-accent": "linear-gradient(135deg, #ff8c00 0%, #00f5ff 100%)",
          "dark-surface": "linear-gradient(135deg, #111111 0%, #1a1a1a 100%)",
          "dark-elevated": "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)",
        },
        // Legacy colors for compatibility
        primary: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          500: "#00f5ff",
          600: "#0284c7",
          700: "#0369a1",
        },
        secondary: {
          50: "#fdf4ff",
          100: "#fae8ff",
          500: "#ff10f0",
          600: "#c026d3",
          700: "#a21caf",
        },
        accent: {
          50: "#fefce8",
          100: "#fef3c7",
          500: "#39ff14",
          600: "#ca8a04",
          700: "#b45309",
        },
      },
      backgroundImage: {
        "gradient-cosmic": "linear-gradient(135deg, #00f5ff 0%, #ff10f0 100%)",
        "gradient-cosmic-secondary":
          "linear-gradient(135deg, #39ff14 0%, #bf00ff 100%)",
        "gradient-cosmic-accent":
          "linear-gradient(135deg, #ff8c00 0%, #00f5ff 100%)",
        "gradient-dark":
          "linear-gradient(135deg, #0a0a0a 0%, #111111 50%, #1a1a1a 100%)",
        "gradient-dark-elevated":
          "linear-gradient(135deg, #111111 0%, #1a1a1a 50%, #2a2a2a 100%)",
        "gradient-surface": "linear-gradient(135deg, #111111 0%, #1a1a1a 100%)",
        "gradient-glass":
          "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
      },
      boxShadow: {
        "cosmic-glow":
          "0 0 20px rgba(0, 245, 255, 0.3), 0 0 40px rgba(0, 245, 255, 0.1)",
        "cosmic-pink":
          "0 0 20px rgba(255, 16, 240, 0.3), 0 0 40px rgba(255, 16, 240, 0.1)",
        "cosmic-green":
          "0 0 20px rgba(57, 255, 20, 0.3), 0 0 40px rgba(57, 255, 20, 0.1)",
        "cosmic-purple":
          "0 0 20px rgba(191, 0, 255, 0.3), 0 0 40px rgba(191, 0, 255, 0.1)",
        "dark-glow": "0 0 30px rgba(0, 0, 0, 0.5), 0 0 60px rgba(0, 0, 0, 0.3)",
      },
      animation: {
        "cosmic-pulse": "cosmic-pulse 2s ease-in-out infinite alternate",
        "cosmic-float": "cosmic-float 6s ease-in-out infinite",
        "cosmic-glow": "cosmic-glow 3s ease-in-out infinite alternate",
        shimmer: "shimmer 2s infinite",
      },
      keyframes: {
        "cosmic-pulse": {
          "0%, 100%": {
            boxShadow:
              "0 0 5px currentColor, 0 0 10px currentColor, 0 0 15px currentColor",
          },
          "50%": {
            boxShadow:
              "0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor",
          },
        },
        "cosmic-float": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "25%": { transform: "translateY(-10px) rotate(2deg)" },
          "50%": { transform: "translateY(-5px) rotate(-1deg)" },
          "75%": { transform: "translateY(-15px) rotate(1deg)" },
        },
        "cosmic-glow": {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
    },
  },
  plugins: [],
};
