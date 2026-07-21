import clsx from "clsx";

export default function Textarea({ label, className, id, ...props }) {
  const areaId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={areaId} className="text-sm font-medium text-ink/70">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={clsx(
          "rounded-md border border-ink/20 px-3 py-2 text-sm outline-none resize-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500",
          className
        )}
        {...props}
      />
    </div>
  );
}
