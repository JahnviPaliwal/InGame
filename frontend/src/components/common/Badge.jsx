import clsx from "clsx";

const TONES = {
  brand: "bg-brand-50 text-brand-600",
  neutral: "bg-ink/5 text-ink/70",
  success: "bg-green-50 text-green-700",
  live: "bg-signal/10 text-signal",
};

export default function Badge({ tone = "neutral", className, children, ...props }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide",
        TONES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
