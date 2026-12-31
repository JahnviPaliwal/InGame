import { X } from "lucide-react";

export default function SkillBadge({ name, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-600">
      {name}
      {onRemove && (
        <button onClick={onRemove} className="rounded-full hover:bg-brand-100">
          <X size={12} />
        </button>
      )}
    </span>
  );
}
