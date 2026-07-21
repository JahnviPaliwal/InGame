/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Semantic, CSS-variable-backed colors instead of literal
        // black/white — this is what makes the whole app re-theme by
        // just toggling a `dark` class on <html>, without every
        // component needing its own `dark:` variants.
        canvas: "rgb(var(--color-canvas) / <alpha-value>)", // page background
        paper: "rgb(var(--color-paper) / <alpha-value>)", // card/surface background
        ink: "rgb(var(--color-ink) / <alpha-value>)", // text/border/icon color (light text in dark mode, dark text in light mode)
        brand: {
          50: "rgb(var(--brand-50) / <alpha-value>)",
          100: "rgb(var(--brand-100) / <alpha-value>)",
          500: "rgb(var(--brand-500) / <alpha-value>)",
          600: "rgb(var(--brand-600) / <alpha-value>)",
        },
        // Reserved exclusively for "this is live right now" states —
        // an active voice channel, a story ring, a recording indicator.
        // Never used decoratively, so it stays meaningful.
        signal: "rgb(var(--signal) / <alpha-value>)",
      },
      fontFamily: {
        // Angular, technical letterforms for headings — a HUD/scoreboard
        // character instead of a soft corporate typeface. Body stays on
        // a quiet, highly-legible face since the app is text-dense.
        display: ['"Chakra Petch"', "sans-serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "0.5rem",
      },
      animation: {
        "spin-slow": "spin 3.5s linear infinite",
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgb(var(--brand-500) / 0.55)" },
          "50%": { boxShadow: "0 0 0 8px rgb(var(--brand-500) / 0)" },
        },
      },
    },
  },
  plugins: [],
};
