import clsx from "clsx";

const SIZES = {
  sm: "w-8 h-8 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-20 h-20 text-xl",
  xl: "w-32 h-32 text-3xl",
};

function initials(name = "") {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default function Avatar({ src, name = "", size = "md", className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx("rounded-full object-cover ring-2 ring-paper", SIZES[size], className)}
      />
    );
  }
  return (
    <div
      className={clsx(
        "rounded-full flex items-center justify-center bg-brand-100 text-brand-600 font-semibold ring-2 ring-paper",
        SIZES[size],
        className
      )}
    >
      {initials(name)}
    </div>
  );
}
