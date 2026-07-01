/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        quantum: {
          900: "#020817",
          800: "#0a1628",
          700: "#0d2137",
          600: "#0f3460",
          500: "#1a4a7a",
          400: "#2563eb",
          300: "#3b82f6",
          200: "#60a5fa",
          100: "#93c5fd",
        },
        neon: {
          green:  "#00ff88",
          blue:   "#00d4ff",
          purple: "#7c3aed",
          red:    "#ff3366",
          yellow: "#fbbf24",
        },
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scan": "scan 2s linear infinite",
      },
      keyframes: {
        scan: {
          "0%":   { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};
