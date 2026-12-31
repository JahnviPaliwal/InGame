import clsx from "clsx";
import { ChevronDown } from "lucide-react";

export default function Dropdown({ options, placeholder, className, ...props }) {
  return (
    <div className="relative">
      <select
        className={clsx(
          "w-full appearance-none border border-fold-line bg-fold-void px-3 py-2 pr-8 text-sm outline-none transition focus:border-brand-500 focus:shadow-[0_0_0_1px_rgba(150,112,250,0.4)]",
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
      <ChevronDown size={16} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-500/70" />
    </div>
  );
}
