import clsx from "clsx";

export default function Input({ label, className, id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={clsx(
          "border border-fold-line bg-fold-void px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:shadow-[0_0_0_1px_rgba(150,112,250,0.4),0_0_14px_rgba(150,112,250,0.18)]",
          className
        )}
        {...props}
      />
    </div>
  );
}
