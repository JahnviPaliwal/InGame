// Server-side validation for avatar data. The avatar itself is drawn in the
// browser from a small JSON config; the server only has to make sure that
// what it stores can't carry anything but known-shaped values.

const HEX = /^#[0-9a-fA-F]{6}$/;
const ID = /^[a-z0-9-]{1,24}$/;

const COLOR_KEYS = ["skin", "eyeColor", "hairColor", "glassesColor", "hatColor", "outfitColor", "accentColor", "background"];
const ID_KEYS = [
  "build", "faceShape", "eyes", "brows", "nose", "mouth", "hair", "facialHair", "glasses", "hat",
  "earrings", "neck", "outfit", "costume", "backgroundStyle",
];
const STICKER_COUNT = 16; // 4 x 4 sprite sheet

// Returns a cleaned config, or null if the input isn't an object. Unknown
// keys are dropped; the renderer falls back to defaults for missing ones.
function sanitizeAvatar(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = { version: 1 };
  for (const key of COLOR_KEYS) {
    if (typeof raw[key] === "string" && HEX.test(raw[key])) out[key] = raw[key].toLowerCase();
  }
  for (const key of ID_KEYS) {
    if (typeof raw[key] === "string" && ID.test(raw[key])) out[key] = raw[key];
  }
  if (Array.isArray(raw.marks)) {
    out.marks = [...new Set(raw.marks.filter((m) => typeof m === "string" && ID.test(m)))].slice(0, 6);
  }
  return out;
}

// Uploaded files live at /uploads/<name> and only ever come from our own
// upload endpoints — anything else (external URLs, paths) is rejected.
function isOwnUploadUrl(value) {
  return typeof value === "string" && /^\/uploads\/[\w.-]+$/.test(value);
}

// A sticker is a reference to one cell of someone's sticker sprite sheet.
function sanitizeSticker(raw) {
  if (!raw || typeof raw !== "object") return null;
  const index = Number(raw.index);
  if (!isOwnUploadUrl(raw.sheet) || !Number.isInteger(index) || index < 0 || index >= STICKER_COUNT) return null;
  return { sheet: raw.sheet, index };
}

// GIFs come from GIPHY's media hosts only. Tracking query strings are dropped,
// and anything that isn't a plain https GIPHY media URL is rejected.
const GIF_URL = /^https:\/\/(?:media\d*|i)\.giphy\.com\/[\w\-./%]+$/;
function sanitizeGif(raw) {
  if (!raw || typeof raw !== "object" || typeof raw.url !== "string") return null;
  const url = raw.url.split("?")[0];
  if (!GIF_URL.test(url)) return null;
  const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 100) : "";
  return { url, title };
}

module.exports = { sanitizeAvatar, sanitizeSticker, sanitizeGif, isOwnUploadUrl, STICKER_COUNT };
