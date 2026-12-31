import { useEffect, useState } from "react";

// Re-renders the component every `intervalMs` with the current time —
// drives countdowns and "has this event started yet" checks.
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
