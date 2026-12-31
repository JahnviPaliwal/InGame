import clsx from "clsx";
import { useBonds } from "../../context/BondsContext";

const SIZES = {
  sm: "w-8 h-8 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-20 h-20 text-xl",
  xl: "w-32 h-32 text-3xl",
};

const FRAME = "shrink-0 rounded-full";

function initials(name = "") {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export default function Avatar({ userId, ...props }) {
  const bonds = useBonds();
  if (!userId || !bonds.has(userId)) return <Picture {...props} />;
  return (
    <span className="bond-ring inline-flex shrink-0 rounded-full p-[3px]" title="Bond">
      <Picture {...props} className={clsx(props.className, "border-2 border-paper")} />
    </span>
  );
}

function Picture({ src, name = "", size = "md", className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx("bg-fold-void object-cover", FRAME, SIZES[size], className)}
      />
    );
  }
  return (
    <div
      className={clsx(
        "flex items-center justify-center bg-brand-100 font-display font-bold text-brand-500",
        FRAME,
        SIZES[size],
        className
      )}
    >
      {initials(name)}
    </div>
  );
}
