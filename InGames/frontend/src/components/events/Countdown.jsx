import clsx from "clsx";
import { useNow } from "../../hooks/useNow";

function format(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(h > 0 ? 2 : 1, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export default function Countdown({ to, className }) {
  const now = useNow(1000);
  const remaining = new Date(to).getTime() - now;
  if (remaining <= 0) return <span className={className}>Ended</span>;
  return (
    <span className={clsx("tabular-nums", remaining < 5 * 60 * 1000 && "font-semibold text-fold-orange", className)}>
      {format(remaining)}
    </span>
  );
}
