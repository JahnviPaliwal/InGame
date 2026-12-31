export const LEVELS = ["Any level", "Beginner", "Intermediate", "Advanced", "Semi-Pro", "Professional"];

export const LANGUAGE_OPTIONS = [
  "English", "Hindi", "Spanish", "French", "German", "Portuguese", "Mandarin",
  "Japanese", "Korean", "Arabic", "Russian", "Bengali", "Tamil", "Telugu", "Marathi",
];

export const POPULAR_GAMES = [
  "PUBG", "Valorant", "League of Legends", "Counter-Strike 2", "Apex Legends", "Fortnite",
  "Overwatch 2", "Dota 2", "Minecraft", "Call of Duty: Warzone", "Rocket League", "FIFA 24",
  "Rainbow Six Siege", "Among Us", "Chess.com",
];

export const TIMER_PRESETS = [10, 15, 30, 60, 120];
export const MIN_TIMER = 5;
export const MAX_TIMER = 240;

export function formatDateTime(value) {
  return new Date(value).toLocaleString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Mirrors the server's phase logic so a card flips to "Ended" the moment its
// timer hits zero, without waiting for a refetch.
//   live | upcoming | in_progress | ended
export function clientPhase(event, now = Date.now()) {
  if (now >= new Date(event.endsAt).getTime()) return "ended";
  if (event.kind === "live") return "live";
  return now < new Date(event.startsAt).getTime() ? "upcoming" : "in_progress";
}

// What the viewer can do right now, from server data + the client clock.
export function eventAction(event, now = Date.now()) {
  const phase = clientPhase(event, now);
  if (event.isHost) return { kind: "host", phase };
  const req = event.myRequest;
  if (req) return { kind: req.status, phase }; // pending | approved | declined
  if (phase === "ended") return { kind: "ended", phase };
  if (phase === "in_progress") return { kind: "started", phase };
  if (event.isFull) return { kind: "full", phase };
  return { kind: "apply", phase };
}
