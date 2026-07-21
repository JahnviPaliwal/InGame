import clsx from "clsx";
import { Search } from "lucide-react";
import Card from "../common/Card";

const CATEGORIES = [
  { value: "quick-call", label: "Call Freely" },
  { value: "event", label: "Bootcamp / Tournament" },
];

export default function JobSearchBar({ filters, onChange }) {
  function toggleCategory(value) {
    onChange({ ...filters, category: filters.category === value ? undefined : value, page: 1 });
  }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2">
        <Search size={18} className="text-ink/40" />
        <input
          value={filters.q || ""}
          onChange={(e) => onChange({ ...filters, q: e.target.value, page: 1 })}
          placeholder="Search by game"
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIES.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => toggleCategory(value)}
            className={clsx(
              "rounded-full border px-3 py-1 text-xs font-medium",
              filters.category === value
                ? "border-brand-500 bg-brand-50 text-brand-600"
                : "border-ink/15 text-ink/60 hover:bg-ink/5"
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </Card>
  );
}
