import clsx from "clsx";
import { ChevronDown } from "lucide-react";

export default function Dropdown({ options, placeholder, className, ...props }) {
  return (
    <div className="relative">
      <select
        className={clsx(
          "w-full appearance-none rounded-md border border-ink/20 bg-paper px-3 py-2 pr-8 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500",
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40" />
    </div>
  );
}
