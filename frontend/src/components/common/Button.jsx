import clsx from "clsx";

// Solid, heavy, angular: every button is a sheared-corner slab.
const VARIANTS = {
  // high-attention CTA — origami orange
  primary:
    "bg-accent text-white shadow-[0_4px_12px_rgb(var(--fold-violet)/0.25)] hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0",
  // matchmaking actions — neon cyan
  cyan: "bg-soft text-canvas hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:opacity-50",
  // lobby / team actions — indigo
  secondary: "bg-fold-indigo/25 text-soft hover:bg-fold-indigo/40 disabled:opacity-50",
  outline: "bg-brand-500/10 text-soft hover:bg-brand-500/20 disabled:opacity-50",
  ghost: "bg-transparent text-ink/60 hover:bg-ink/5 hover:text-ink",
  success: "bg-fold-jade text-canvas hover:brightness-110 disabled:opacity-50",
  danger: "bg-red-600 text-white hover:bg-red-500 disabled:opacity-50",
};

const SIZES = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-1.5 text-xs",
  lg: "px-6 py-2.5 text-sm",
};

export default function Button({ variant = "primary", size = "md", className, children, ...props }) {
  return (
    <button
      className={clsx(
        "pad-btn inline-flex items-center justify-center gap-1.5 font-grotesk font-bold uppercase tracking-wider transition duration-150 disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
