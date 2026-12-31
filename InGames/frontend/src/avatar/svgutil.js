const HEX = /^#[0-9a-fA-F]{6}$/;

// Colors are the only free-form values in an avatar config, so every one is
// validated before it can reach the SVG string.
export const safeColor = (value, fallback) => (typeof value === "string" && HEX.test(value) ? value.toLowerCase() : fallback);

function parse(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function toHex([r, g, b]) {
  return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}

// amt in -1..1: negative darkens, positive lightens.
export function shade(hex, amt) {
  return toHex(parse(hex).map((v) => (amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
}
export function mix(a, b, t) {
  const pa = parse(a);
  const pb = parse(b);
  return toHex(pa.map((v, i) => v + (pb[i] - v) * t));
}
export function luminance(hex) {
  const [r, g, b] = parse(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

let counter = 0;
export const nextId = () => `av${++counter}`;

export const n = (v) => Math.round(v * 100) / 100;
