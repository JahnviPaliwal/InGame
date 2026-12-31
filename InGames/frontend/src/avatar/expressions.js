import { heart, star } from "./face";

// Each sticker = an expression (eyes/brows/mouth), optional arm pose, optional
// glasses override, and an overlay (hearts, text banner, ...).
export const EXPRESSIONS = {
  happy: { eyes: "open", brows: "raised", mouth: "grin", overlay: "sparkles" },
  lol: { eyes: "squint", brows: "raised", mouth: "laugh", overlay: "lol" },
  love: { eyes: "hearts", brows: "raised", mouth: "smile", overlay: "hearts", blush: true },
  cool: { eyes: "open", brows: "normal", mouth: "smirk", glasses: "sunglasses", pose: "thumbsup", overlay: "cool" },
  wink: { eyes: "wink", brows: "raised", mouth: "tongue", overlay: "sparkles" },
  angry: { eyes: "angry", brows: "angry", mouth: "gritted", tint: true, overlay: "anger" },
  sad: { eyes: "cry", brows: "sad", mouth: "wobbly", overlay: "sad" },
  wow: { eyes: "wide", brows: "raised", mouth: "open", overlay: "wow" },
  sleepy: { eyes: "closed", brows: "normal", mouth: "sleep", overlay: "zzz" },
  gg: { eyes: "happy", brows: "raised", mouth: "grin", overlay: "gg" },
  think: { eyes: "open", brows: "raised", mouth: "flat", overlay: "think" },
  oops: { eyes: "open", brows: "sad", mouth: "gritted", overlay: "oops" },
  hi: { eyes: "happy", brows: "raised", mouth: "smile", pose: "wave", overlay: "hi" },
  ok: { eyes: "wink", brows: "raised", mouth: "smile", pose: "thumbsup", overlay: "ok" },
  tilt: { eyes: "angry", brows: "angry", mouth: "scream", tint: true, overlay: "tilt" },
  win: { eyes: "stars", brows: "raised", mouth: "laugh", pose: "cheer", overlay: "win" },
};

const FONT = `font-family="'Arial Black', Arial, Helvetica, sans-serif" font-weight="900"`;

function pill(text, color, x = 8, y = 10) {
  const w = 26 + text.length * 13;
  return (
    `<g transform="rotate(-6 ${x + w / 2} ${y + 15})"><rect x="${x}" y="${y}" width="${w}" height="30" rx="15" fill="#fff" stroke="${color}" stroke-width="3"/>` +
    `<text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" ${FONT} font-size="17" fill="${color}">${text}</text></g>`
  );
}

const drop = (x, y, fill = "#6ec3ff") =>
  `<path d="M${x} ${y} C${x - 7} ${y + 10} ${x - 5} ${y + 18} ${x} ${y + 18} C${x + 5} ${y + 18} ${x + 7} ${y + 10} ${x} ${y}Z" fill="${fill}" stroke="#3f9ae0" stroke-width="1"/>`;

const confetti = () =>
  [[24, 60, "#ff5d8f", -20], [200, 40, "#ffd23f", 25], [36, 150, "#3ddc84", 40], [214, 120, "#4d8fd6", -30], [190, 18, "#ff5d8f", 10], [20, 100, "#ffd23f", 60], [212, 170, "#3ddc84", -15]]
    .map(([x, y, f, r]) => `<rect x="${x}" y="${y}" width="9" height="5" rx="1.5" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`)
    .join("");

export function overlay(name) {
  switch (name) {
    case "sparkles":
      return star(196, 44, 9, "#ffd23f") + star(34, 74, 6, "#ffd23f") + star(208, 92, 5, "#fff");
    case "hearts":
      return heart(198, 50, 1.5, "#ff3b6b") + heart(36, 66, 1.1, "#ff7aa0") + heart(210, 110, 0.9, "#ff7aa0") + heart(30, 140, 1.2, "#ff3b6b");
    case "lol":
      return drop(52, 96) + drop(188, 96) + pill("LOL", "#e8553d");
    case "cool":
      return star(200, 40, 8, "#fff") + pill("COOL", "#2f5fe0");
    case "anger":
      return `<path d="M178 40 q10 0 10 10 M196 40 q-10 0 -10 10 M178 64 q10 0 10 -10 M196 64 q-10 0 -10 -10" stroke="#e63946" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case "sad":
      return `<ellipse cx="196" cy="48" rx="20" ry="11" fill="#9aa7b8"/><ellipse cx="180" cy="54" rx="16" ry="9" fill="#9aa7b8"/><ellipse cx="212" cy="56" rx="14" ry="8" fill="#9aa7b8"/>` + drop(190, 70) + drop(206, 74);
    case "wow":
      return pill("WOW!", "#8a4be0") + star(204, 52, 8, "#ffd23f") + star(32, 84, 6, "#ffd23f");
    case "zzz":
      return `<text x="176" y="62" ${FONT} font-size="26" fill="#4d8fd6">Z</text><text x="196" y="42" ${FONT} font-size="20" fill="#4d8fd6">Z</text><text x="212" y="26" ${FONT} font-size="15" fill="#4d8fd6">Z</text>`;
    case "gg":
      return pill("GG", "#2fb36a") + star(200, 52, 8, "#ffd23f");
    case "think":
      return `<text x="188" y="72" ${FONT} font-size="46" fill="#4d8fd6">?</text><circle cx="40" cy="64" r="4" fill="#fff" stroke="#9aa7b8"/><circle cx="26" cy="46" r="2.5" fill="#fff" stroke="#9aa7b8"/>`;
    case "oops":
      return drop(184, 66, "#9fd8ff") + pill("OOPS", "#e8a13d");
    case "hi":
      return pill("HI!", "#4f6df5");
    case "ok":
      return pill("OK", "#2fb36a");
    case "tilt":
      return `<path d="M176 40 q10 0 10 10 M194 40 q-10 0 -10 10 M176 64 q10 0 10 -10 M194 64 q-10 0 -10 -10" stroke="#e63946" stroke-width="4" fill="none" stroke-linecap="round"/>` + pill("TILT", "#e63946");
    case "win":
      return confetti() + pill("WIN!", "#e8a13d") + star(204, 56, 10, "#ffd23f");
    default:
      return "";
  }
}

// ---- arm poses -------------------------------------------------------------
export function pose(ctx, name) {
  const skin = ctx.skin;
  const outline = ctx.skinDD;
  const sleeve = ctx.oc;
  const sleeveEdge = ctx.sleeveEdge;
  const limb = (x1, y1, x2, y2, w, fill, edge) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${edge}" stroke-width="${w + 3}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
  const arm = (mirror) => {
    const g = limb(34, 238, 44, 196, 26, sleeve, sleeveEdge) + limb(44, 196, 40, 158, 17, skin, outline) +
      `<circle cx="40" cy="146" r="14" fill="${skin}" stroke="${outline}" stroke-width="1.6"/><path d="M31 140 H49 M32 147 H48" stroke="${outline}" stroke-width="1.2" opacity=".6"/>`;
    return mirror ? `<g transform="translate(240 0) scale(-1 1)">${g}</g>` : g;
  };
  switch (name) {
    case "cheer":
      return arm(false) + arm(true);
    case "wave": {
      const fingers = [[-9, -10, -16], [-3, -15, -5], [4, -15, 6], [10, -10, 18]]
        .map(([dx, dy, rot]) => `<ellipse cx="${214 + dx}" cy="${142 + dy}" rx="3.8" ry="9" fill="${skin}" stroke="${outline}" stroke-width="1.2" transform="rotate(${rot} ${214 + dx} ${142 + dy})"/>`)
        .join("");
      return (
        limb(176, 236, 206, 200, 26, sleeve, sleeveEdge) + limb(206, 200, 214, 160, 17, skin, outline) +
        fingers + `<circle cx="214" cy="148" r="12.5" fill="${skin}" stroke="${outline}" stroke-width="1.6"/>` +
        `<ellipse cx="200" cy="150" rx="3.6" ry="8" fill="${skin}" stroke="${outline}" stroke-width="1.2" transform="rotate(-38 200 150)"/>` +
        `<path d="M232 128 Q240 144 232 160 M238 122 Q250 144 238 166" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`
      );
    }
    case "thumbsup":
      return (
        limb(176, 256, 184, 232, 28, sleeve, sleeveEdge) +
        `<rect x="168" y="204" width="34" height="28" rx="11" fill="${skin}" stroke="${outline}" stroke-width="1.6"/>` +
        `<rect x="183" y="180" width="13" height="32" rx="6.5" fill="${skin}" stroke="${outline}" stroke-width="1.6" transform="rotate(8 189 196)"/>` +
        `<path d="M172 216 H200 M172 223 H200" stroke="${outline}" stroke-width="1.1" opacity=".6"/>`
      );
    default:
      return "";
  }
}
