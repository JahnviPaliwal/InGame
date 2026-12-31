// The user's secondary colour. null = the built-in violet. Saved in this browser only.
const KEY = "ingames-accent";
const VARS = ["--brand-50", "--brand-100", "--brand-500", "--brand-600", "--fold-orange", "--fold-violet",
  "--fold-jade", "--fold-indigo", "--accent-soft", "--grad-from", "--grad-to", "--accent-gradient"];
const RAINBOW = "linear-gradient(90deg, #dc2626, #ea580c, #ca8a04, #16a34a, #2563eb, #7c3aed)";

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ");

export function loadAccent() {
  try {
    const a = JSON.parse(localStorage.getItem(KEY));
    return a && (a.rainbow || (a.from && a.to)) ? a : null;
  } catch {
    return null;
  }
}

export function applyAccent(accent) {
  const root = document.documentElement;
  VARS.forEach((v) => root.style.removeProperty(v));
  delete root.dataset.accent;
  if (!accent) return;
  root.dataset.accent = "custom";
  if (accent.rainbow) {
    root.style.setProperty("--accent-gradient", RAINBOW);
    return;
  }
  const from = toRgb(accent.from);
  const to = toRgb(accent.to);
  const white = [255, 255, 255];
  const canvas = [9, 13, 22];
  const values = [mix(canvas, from, 0.18), mix(canvas, from, 0.32), mix(from, white, 0.1), mix(from, white, 0.3),
    from.join(" "), from.join(" "), mix(from, white, 0.3), mix(from, canvas, 0.2), mix(from, white, 0.55),
    from.join(" "), to.join(" "), `linear-gradient(135deg, ${accent.from}, ${accent.to})`];
  VARS.forEach((v, i) => root.style.setProperty(v, values[i]));
}

export function saveAccent(accent) {
  applyAccent(accent);
  try {
    if (accent) localStorage.setItem(KEY, JSON.stringify(accent));
    else localStorage.removeItem(KEY);
  } catch {
    // storage unavailable: the colour still applies until reload
  }
}
