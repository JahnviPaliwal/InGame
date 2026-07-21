import clsx from "clsx";

const VARIANTS = {
  primary: "bg-brand-500 text-white hover:bg-brand-600 hover:shadow-md disabled:opacity-50",
  secondary: "bg-brand-50 text-brand-500 hover:bg-brand-100",
  outline: "border border-brand-500 text-brand-500 hover:bg-brand-50 bg-transparent",
  ghost: "text-ink/60 hover:bg-ink/5 bg-transparent",
  danger: "bg-red-600 text-white hover:bg-red-700 hover:shadow-md",
};

const SIZES = {
  sm: "px-3 py-1 text-sm",
  md: "px-4 py-1.5 text-sm",
  lg: "px-6 py-2.5 text-base",
};

export default function Button({ variant = "primary", size = "md", className, children, ...props }) {
  return (
    <button
      className={clsx(
        "rounded-sm inline-flex items-center justify-center gap-1.5 font-semibold",
        "transition-all duration-150 hover:-translate-y-px active:translate-y-0",
        "disabled:cursor-not-allowed disabled:hover:translate-y-0",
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
