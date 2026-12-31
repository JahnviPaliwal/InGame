/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // InGames palette, all CSS-variable backed (see index.css). `ink` is the
        // light text color and is used at various opacities for secondary
        // text and hairlines; `brand` is the cyber-cyan focus/active color.
        canvas: "rgb(var(--color-canvas) / <alpha-value>)", // #090D16 page
        paper: "rgb(var(--color-paper) / <alpha-value>)", // #121824 cards/panels
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        brand: {
          50: "rgb(var(--brand-50) / <alpha-value>)",
          100: "rgb(var(--brand-100) / <alpha-value>)",
          500: "rgb(var(--brand-500) / <alpha-value>)",
          600: "rgb(var(--brand-600) / <alpha-value>)",
        },
        soft: "rgb(var(--accent-soft) / <alpha-value>)",
        fold: {
          void: "rgb(var(--fold-void) / <alpha-value>)", // #070B12 inputs / inset panels
          line: "rgb(var(--fold-line) / <alpha-value>)", // #1E293B structural edges
          orange: "rgb(var(--fold-orange) / <alpha-value>)", // #FF5722 CTAs, live
          jade: "rgb(var(--fold-jade) / <alpha-value>)", // #10B981 online / open slots
          indigo: "rgb(var(--fold-indigo) / <alpha-value>)", // #6366F1
          violet: "rgb(var(--fold-violet) / <alpha-value>)", // #8B5CF6
        },
      },
      fontFamily: {
        sans: ["Inter", "Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Rajdhani", "Space Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
        grotesk: ["Space Grotesk", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["Space Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        card: "0px",
      },
    },
  },
  plugins: [],
};
