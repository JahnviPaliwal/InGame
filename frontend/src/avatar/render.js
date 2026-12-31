import {
  BUILDS, FACE_SHAPES, EYES, BROWS, NOSES, MOUTHS, HAIR, FACIAL_HAIR, GLASSES, HATS, EARRINGS, NECKWEAR,
  MARKS, OUTFITS, COSTUMES, BACKGROUND_STYLES, DEFAULT_AVATAR,
} from "./options";
import { safeColor, shade, nextId, n } from "./svgutil";
import { FACES, BUILD_DATA, torsoPath, neck, ears, earrings, headShape, eyes, brows, nose, mouth, marks } from "./face";
import { hairLayers, facialHair, hat, glasses, neckwear } from "./hair";
import { outfit, costume } from "./outfits";
import { EXPRESSIONS, overlay, pose } from "./expressions";

const pick = (list, value, fallback) => (list.some((o) => o.id === value) ? value : fallback);

// Turns anything (including a hostile / outdated stored config) into a valid
// config: unknown ids fall back to defaults and colors must be #rrggbb.
export function normalizeAvatar(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const d = DEFAULT_AVATAR;
  const markList = Array.isArray(r.marks) ? [...new Set(r.marks.filter((m) => MARKS.some((o) => o.id === m)))].slice(0, 6) : [];
  return {
    skin: safeColor(r.skin, d.skin),
    build: pick(BUILDS, r.build, d.build),
    faceShape: pick(FACE_SHAPES, r.faceShape, d.faceShape),
    eyes: pick(EYES, r.eyes, d.eyes),
    eyeColor: safeColor(r.eyeColor, d.eyeColor),
    brows: pick(BROWS, r.brows, d.brows),
    nose: pick(NOSES, r.nose, d.nose),
    mouth: pick(MOUTHS, r.mouth, d.mouth),
    hair: pick(HAIR, r.hair, d.hair),
    hairColor: safeColor(r.hairColor, d.hairColor),
    facialHair: pick(FACIAL_HAIR, r.facialHair, d.facialHair),
    glasses: pick(GLASSES, r.glasses, d.glasses),
    glassesColor: safeColor(r.glassesColor, d.glassesColor),
    hat: pick(HATS, r.hat, d.hat),
    hatColor: safeColor(r.hatColor, d.hatColor),
    earrings: pick(EARRINGS, r.earrings, d.earrings),
    neck: pick(NECKWEAR, r.neck, d.neck),
    marks: markList,
    outfit: pick(OUTFITS, r.outfit, d.outfit),
    outfitColor: safeColor(r.outfitColor, d.outfitColor),
    accentColor: safeColor(r.accentColor, d.accentColor),
    costume: pick(COSTUMES, r.costume, d.costume),
    background: safeColor(r.background, d.background),
    backgroundStyle: pick(BACKGROUND_STYLES, r.backgroundStyle, d.backgroundStyle),
  };
}

const BIG = { x: -60, y: -60, w: 360, h: 420, rx: 0 };
export const VIEWS = {
  full: { vb: "0 0 240 282", rect: BIG },
  profile: { vb: "-7 -14 254 254", rect: BIG },
  head: { vb: "36 -6 168 196", rect: BIG },
  sticker: { vb: "-2 -12 244 254", rect: { x: 2, y: -8, w: 236, h: 246, rx: 44 }, card: true },
};

function background(c, id, r) {
  if (c.backgroundStyle === "none") return "";
  const bg = c.background;
  const rect = (fill, extra = "") => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}" fill="${fill}" ${extra}/>`;
  switch (c.backgroundStyle) {
    case "gradient":
      return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(bg, 0.32)}"/><stop offset="1" stop-color="${shade(bg, -0.14)}"/></linearGradient></defs>` + rect(`url(#${id}g)`);
    case "dots":
      return rect(bg) + `<defs><pattern id="${id}p" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="3" fill="#fff" opacity="0.4"/></pattern></defs>` + rect(`url(#${id}p)`);
    case "grid":
      return rect(bg) + `<defs><pattern id="${id}p" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0 H0 V24" stroke="#fff" stroke-width="1.4" fill="none" opacity="0.4"/></pattern></defs>` + rect(`url(#${id}p)`);
    case "rays": {
      let wedges = "";
      const cx = 120;
      const cy = 120;
      for (let i = 0; i < 16; i += 2) {
        const a1 = (i * 22.5 * Math.PI) / 180;
        const a2 = ((i + 1) * 22.5 * Math.PI) / 180;
        wedges += `<path d="M${cx} ${cy} L${n(cx + Math.cos(a1) * 400)} ${n(cy + Math.sin(a1) * 400)} L${n(cx + Math.cos(a2) * 400)} ${n(cy + Math.sin(a2) * 400)}Z" fill="#fff" opacity="0.22"/>`;
      }
      return rect(bg) + `<g clip-path="url(#${id}bgc)">${wedges}</g><defs><clipPath id="${id}bgc"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${r.rx}"/></clipPath></defs>`;
    }
    default:
      return rect(bg);
  }
}

/**
 * Renders an avatar as an SVG string.
 * opts: { view: "profile"|"full"|"head"|"sticker", viewBox?: string, expression?: sticker id, size?: px }
 */
export function renderAvatarSvg(raw, opts = {}) {
  let c = normalizeAvatar(raw);
  const id = nextId();
  const ex = opts.expression ? EXPRESSIONS[opts.expression] || null : null;
  if (ex?.glasses && c.glasses === "none") c = { ...c, glasses: ex.glasses, glassesColor: "#14161f" };
  if (ex?.blush && !c.marks.includes("blush")) c = { ...c, marks: [...c.marks, "blush"] };

  const view = VIEWS[opts.view] || VIEWS.profile;
  const skin = c.skin;
  const build = BUILD_DATA[c.build];
  const ctx = {
    c, id, ex,
    skin, skinD: shade(skin, -0.2), skinDD: shade(skin, -0.48),
    hair: c.hairColor,
    browColor: c.hair === "none" ? shade(skin, -0.5) : shade(c.hairColor, -0.1),
    accent: c.accentColor, ac: c.accentColor, oc: c.outfitColor,
    sleeveEdge: shade(c.outfitColor, -0.38),
    hatC: c.hatColor, glassesC: c.glassesColor,
    face: FACES[c.faceShape], build,
  };
  ctx.torso = torsoPath(build);

  const cos = costume(ctx);
  const outf = cos || outfit(ctx);
  const hairL = hairLayers(ctx);
  const fh = cos?.hidesFacialHair ? { under: "", over: "" } : facialHair(ctx);
  const showHat = !(cos && cos.hidesHat);
  const hatL = showHat ? hat(ctx) : { back: "", front: "" };

  const body = [
    outf.behind || "",
    cos?.behind || "",
    hairL.back,
    hatL.back,
    neck(ctx),
    outf.body,
    ex?.pose ? pose(ctx, ex.pose) : "",
    cos ? "" : neckwear(ctx),
    ears(ctx),
    earrings(ctx),
    headShape(ctx),
    ex?.tint ? `<path d="${ctx.face.d}" fill="#ff3b30" opacity="0.22"/>` : "",
    cos?.underFace || "",
    marks(ctx),
    nose(ctx),
    eyes(ctx),
    brows(ctx),
    fh.under,
    mouth(ctx),
    fh.over,
    cos?.overFace || "",
    glasses(ctx),
    cos?.hidesHair ? "" : hairL.front,
    hatL.front,
    cos?.head || "",
    ex ? overlay(ex.overlay) : "",
  ].join("");

  const vb = opts.viewBox || view.vb;
  const bgSvg = background(c, id, view.rect);
  const defs = `<defs><clipPath id="${id}t"><path d="${ctx.torso}"/></clipPath><clipPath id="${id}f"><path d="${ctx.face.d}"/></clipPath>` +
    (view.card ? `<clipPath id="${id}c"><rect x="${view.rect.x}" y="${view.rect.y}" width="${view.rect.w}" height="${view.rect.h}" rx="${view.rect.rx}"/></clipPath>` : "") + `</defs>`;

  const content = view.card
    ? `<g clip-path="url(#${id}c)">${view.card && c.backgroundStyle === "none" ? `<rect x="${view.rect.x}" y="${view.rect.y}" width="${view.rect.w}" height="${view.rect.h}" rx="${view.rect.rx}" fill="#fff"/>` : ""}${bgSvg}${body}</g>` +
      `<rect x="${view.rect.x}" y="${view.rect.y}" width="${view.rect.w}" height="${view.rect.h}" rx="${view.rect.rx}" fill="none" stroke="#fff" stroke-width="6"/>`
    : bgSvg + body;

  const size = opts.size ? ` width="${opts.size}" height="${opts.size}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size}>${defs}${content}</svg>`;
}
