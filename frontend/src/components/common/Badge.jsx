import clsx from "clsx";

// Status pills: jade = open/ready/online, cyan = ranked/active, violet =
// tournament/progression, orange = live.
const TONES = {
  brand: "border-brand-500/40 bg-brand-500/10 text-brand-500",
  neutral: "border-ink/10 bg-ink/5 text-ink/60",
  success: "border-fold-jade/40 bg-fold-jade/10 text-fold-jade",
  violet: "border-fold-violet/40 bg-fold-violet/15 text-soft",
  orange: "border-fold-orange/40 bg-fold-orange/10 text-fold-orange",
};

export default function Badge({ tone = "neutral", className, children, ...props }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        TONES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
