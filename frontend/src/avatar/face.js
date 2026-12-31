import { shade, mix } from "./svgutil";

// Layout constants (viewBox is 240 x 280; head centre ~ (120, 108)).
export const FACES = {
  oval: { w: 50, d: "M70 106 C70 66 92 43 120 43 C148 43 170 66 170 106 C170 142 148 168 120 168 C92 168 70 142 70 106Z" },
  round: { w: 56, d: "M64 108 C64 70 88 46 120 46 C152 46 176 70 176 108 C176 146 152 166 120 166 C88 166 64 146 64 108Z" },
  square: { w: 52, d: "M68 82 C68 54 90 44 120 44 C150 44 172 54 172 82 L172 126 C172 152 152 168 128 168 L112 168 C88 168 68 152 68 126Z" },
  heart: { w: 52, d: "M68 88 C68 56 92 44 120 44 C148 44 172 56 172 88 C172 124 148 150 128 164 C124 168 120 170 120 170 C120 170 116 168 112 164 C92 150 68 124 68 88Z" },
  long: { w: 46, d: "M74 104 C74 62 94 38 120 38 C146 38 166 62 166 104 C166 148 146 178 120 178 C94 178 74 148 74 104Z" },
};

export const BUILD_DATA = {
  slim: { hw: 62, sh: 216, nw: 15 },
  average: { hw: 76, sh: 214, nw: 17 },
  broad: { hw: 94, sh: 212, nw: 20 },
  athletic: { hw: 88, sh: 210, nw: 19 },
  soft: { hw: 80, sh: 216, nw: 17 },
};

export function torsoPath({ hw, sh }) {
  return (
    `M${120 - hw} 282 L${120 - hw} ${sh + 36} Q${120 - hw} ${sh + 2} ${120 - hw * 0.6} ${sh - 6} ` +
    `Q${90} ${sh - 12} ${98} ${sh - 22} L${142} ${sh - 22} Q${150} ${sh - 12} ${120 + hw * 0.6} ${sh - 6} ` +
    `Q${120 + hw} ${sh + 2} ${120 + hw} ${sh + 36} L${120 + hw} 282 Z`
  );
}

export function neck(ctx) {
  const { nw } = ctx.build;
  return (
    `<rect x="${120 - nw}" y="146" width="${nw * 2}" height="${ctx.build.sh - 150}" rx="${nw * 0.4}" fill="${ctx.skin}"/>` +
    `<ellipse cx="120" cy="172" rx="${nw}" ry="13" fill="${ctx.skinD}" opacity="0.55"/>`
  );
}

export function ears(ctx) {
  const x = ctx.face.w + 1;
  const e = (cx) =>
    `<ellipse cx="${cx}" cy="114" rx="8" ry="11.5" fill="${ctx.skin}" stroke="${ctx.skinD}" stroke-width="1"/>` +
    `<ellipse cx="${cx + (cx < 120 ? 1 : -1)}" cy="115" rx="3.6" ry="6.5" fill="${ctx.skinD}" opacity="0.6"/>`;
  return e(120 - x) + e(120 + x);
}

export function earrings(ctx) {
  if (ctx.c.earrings === "none") return "";
  const x = ctx.face.w + 1;
  const gold = "#f2c14e";
  const one = (cx) => {
    if (ctx.c.earrings === "studs") return `<circle cx="${cx}" cy="126" r="3.2" fill="${gold}" stroke="#b8862a" stroke-width=".6"/>`;
    if (ctx.c.earrings === "hoops") return `<circle cx="${cx}" cy="133" r="7" fill="none" stroke="${gold}" stroke-width="2.4"/>`;
    return `<line x1="${cx}" y1="126" x2="${cx}" y2="138" stroke="${gold}" stroke-width="1.4"/><circle cx="${cx}" cy="141" r="4" fill="${ctx.accent}" stroke="${gold}" stroke-width="1.2"/>`;
  };
  return one(120 - x) + one(120 + x);
}

export function headShape(ctx) {
  return (
    `<path d="${ctx.face.d}" fill="${ctx.skin}" stroke="${ctx.skinD}" stroke-width="1.2"/>` +
    // soft cheek shading
    `<ellipse cx="120" cy="150" rx="${ctx.face.w * 0.7}" ry="14" fill="${ctx.skinD}" opacity="0.18" clip-path="url(#${ctx.id}f)"/>`
  );
}

// ---- eyes ---------------------------------------------------------------
const EYE_X = [99, 141];
const EYE_Y = 108;

function openEye(ctx, x, style, scale = 1) {
  const line = ctx.skinDD;
  const iris = ctx.c.eyeColor;
  const irisEdge = shade(iris, -0.35);
  const side = x < 120 ? -1 : 1; // -1 = viewer-left eye (outer corner points left)
  const y = EYE_Y;
  const eye = (rx, ry, ir, pr, extra = "") =>
    `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})">` +
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${line}" stroke-width="1"/>` +
    `<circle cx="${x}" cy="${y + 0.5}" r="${ir}" fill="${iris}" stroke="${irisEdge}" stroke-width="0.8"/>` +
    `<circle cx="${x}" cy="${y + 0.5}" r="${pr}" fill="#10121a"/>` +
    `<circle cx="${x - ir * 0.35}" cy="${y - ir * 0.4}" r="${Math.max(1.1, ir * 0.28)}" fill="#fff"/>` +
    extra +
    `</g>`;
  switch (style) {
    case "almond":
      return eye(10.5, 6.6, 4.9, 2.3, `<path d="M${x - side * 10} ${y - 1} Q${x - side * 14} ${y - 3} ${x - side * 15.5} ${y - 6}" stroke="${line}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
    case "wide":
      return eye(8.6, 11, 5.8, 2.6);
    case "narrow":
      return eye(11, 4.8, 3.9, 1.9);
    case "sleepy":
      return eye(9.5, 8.5, 5.2, 2.4, `<path d="M${x - 10.5} ${y + 0.5} L${x + 10.5} ${y + 0.5} L${x + 10.5} ${y - 12} L${x - 10.5} ${y - 12}Z" fill="${ctx.skin}"/><path d="M${x - 10} ${y + 0.5} Q${x} ${y - 3} ${x + 10} ${y + 0.5}" stroke="${line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
    case "big":
      return eye(11.5, 14, 8.6, 4.2, `<circle cx="${x + 3}" cy="${y + 4}" r="2" fill="#fff" opacity="0.8"/>`);
    case "cat":
      return eye(10.4, 6.8, 5, 2.4, `<path d="M${x - side * 9} ${y - 1} L${x - side * 17} ${y - 7}" stroke="${line}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
    case "lashes": {
      let lashes = "";
      for (let i = 0; i < 4; i++) {
        const a = (-120 + i * 22) * (Math.PI / 180);
        const ox = side < 0 ? -1 : 1;
        const bx = x + Math.cos(a) * 9.5 * (side === 1 ? 1 : 1);
        const by = y + Math.sin(a) * 10;
        lashes += `<line x1="${bx}" y1="${by}" x2="${bx + Math.cos(a) * 5 * ox * 0 + (i - 1.5) * 1.6}" y2="${by - 5}" stroke="#1b1b22" stroke-width="1.5" stroke-linecap="round"/>`;
      }
      return eye(9, 9.5, 5.4, 2.5, lashes);
    }
    case "dot":
      return `<circle cx="${x}" cy="${y + 1}" r="${3.6 * scale}" fill="#14161f"/><circle cx="${x - 1}" cy="${y}" r="1" fill="#fff"/>`;
    default:
      return eye(9, 9.5, 5.6, 2.6);
  }
}

const heart = (cx, cy, s, fill) =>
  `<path d="M${cx} ${cy + 5 * s} C${cx - 11 * s} ${cy - 2 * s} ${cx - 6 * s} ${cy - 11 * s} ${cx} ${cy - 4 * s} C${cx + 6 * s} ${cy - 11 * s} ${cx + 11 * s} ${cy - 2 * s} ${cx} ${cy + 5 * s}Z" fill="${fill}"/>`;
const star = (cx, cy, r, fill) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (-90 + i * 36) * (Math.PI / 180);
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad).toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
};
export { heart, star };

export function eyes(ctx) {
  const mode = ctx.ex?.eyes || "open";
  const dark = "#1b1d27";
  const arc = (x, dy = 0) => `<path d="M${x - 9} ${EYE_Y + 3 + dy} Q${x} ${EYE_Y - 9 + dy} ${x + 9} ${EYE_Y + 3 + dy}" stroke="${dark}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const closed = (x) => `<path d="M${x - 9} ${EYE_Y} Q${x} ${EYE_Y + 6} ${x + 9} ${EYE_Y}" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const tear = (x) => `<path d="M${x} ${EYE_Y + 12} C${x - 5} ${EYE_Y + 20} ${x - 3} ${EYE_Y + 28} ${x} ${EYE_Y + 28} C${x + 3} ${EYE_Y + 28} ${x + 5} ${EYE_Y + 20} ${x} ${EYE_Y + 12}Z" fill="#6ec3ff" stroke="#3f9ae0" stroke-width=".8"/>`;
  let out = "";
  for (const [i, x] of EYE_X.entries()) {
    if (mode === "happy") out += arc(x);
    else if (mode === "closed") out += closed(x);
    else if (mode === "wink") out += i === 1 ? arc(x) : openEye(ctx, x, ctx.c.eyes);
    else if (mode === "hearts") out += heart(x, EYE_Y, 1.25, "#ff3b6b");
    else if (mode === "stars") out += star(x, EYE_Y, 11, "#ffd23f");
    else if (mode === "squint")
      out += i === 0
        ? `<path d="M${x - 8} ${EYE_Y - 7} L${x + 7} ${EYE_Y} L${x - 8} ${EYE_Y + 7}" stroke="${dark}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="M${x + 8} ${EYE_Y - 7} L${x - 7} ${EYE_Y} L${x + 8} ${EYE_Y + 7}" stroke="${dark}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    else if (mode === "wide") out += openEye(ctx, x, ctx.c.eyes === "dot" ? "dot" : "wide", 1.15);
    else if (mode === "cry") out += openEye(ctx, x, ctx.c.eyes) + tear(x + (i ? 4 : -4));
    else if (mode === "angry") out += openEye(ctx, x, ctx.c.eyes === "big" ? "round" : ctx.c.eyes);
    else if (mode === "flat")
      out += `<path d="M${x - 9} ${EYE_Y} H${x + 9}" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`;
    else out += openEye(ctx, x, ctx.c.eyes);
  }
  return out;
}

export function brows(ctx) {
  const style = ctx.c.brows;
  if (style === "none") return "";
  const col = ctx.browColor;
  const mood = ctx.ex?.brows || "normal";
  const shapes = {
    thin: [`M88 93 Q99 87 111 92`, 2.2],
    soft: [`M88 94 Q99 88 111 93`, 3.4],
    arched: [`M87 95 Q97 82 112 91`, 3.4],
    straight: [`M88 92 L111 92`, 4],
    thick: [`M88 93 Q99 87 111 92`, 5.4],
    bushy: [`M87 94 Q99 85 112 92`, 7],
  };
  const [d, w] = shapes[style] || shapes.soft;
  const lift = mood === "raised" ? -6 : 0;
  const rot = mood === "angry" ? 16 : mood === "sad" ? -14 : 0;
  const left = `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" transform="translate(0 ${lift}) rotate(${rot} 99 92)"/>`;
  return `<g>${left}<g transform="translate(240 0) scale(-1 1)">${left}</g></g>`;
}

export function nose(ctx) {
  const s = ctx.skinDD;
  const f = shade(ctx.skin, -0.12);
  switch (ctx.c.nose) {
    case "none":
      return "";
    case "button":
      return `<ellipse cx="120" cy="124" rx="4.6" ry="3.6" fill="${f}" stroke="${s}" stroke-width="1"/>`;
    case "long":
      return `<path d="M118 106 L115.5 125 Q120 130 124.5 125" stroke="${s}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "wide":
      return `<path d="M111 124 Q120 132 129 124" stroke="${s}" stroke-width="1.9" fill="none" stroke-linecap="round"/><circle cx="114" cy="125" r="1.3" fill="${s}"/><circle cx="126" cy="125" r="1.3" fill="${s}"/>`;
    case "pointed":
      return `<path d="M120 104 L114.5 125.5 Q120 129 125.5 125.5" stroke="${s}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "snub":
      return `<circle cx="115.5" cy="125" r="1.7" fill="${s}"/><circle cx="124.5" cy="125" r="1.7" fill="${s}"/>`;
    default:
      return `<path d="M116.5 124 Q120 128.5 123.5 124" stroke="${s}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
  }
}

export function mouth(ctx) {
  const lip = mix(ctx.skin, "#b8454b", 0.62);
  const dark = "#5b1f27";
  const mode = ctx.ex?.mouth || ctx.c.mouth;
  const stroke = (d, w = 2.6) => `<path d="${d}" stroke="${lip}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tongue = (d) => `<path d="${d}" fill="#ef6f86"/>`;
  switch (mode) {
    case "neutral":
    case "flat":
      return stroke("M110 142 H130");
    case "grin":
      return `<path d="M105 136 Q120 158 135 136 Q120 140 105 136Z" fill="#fff" stroke="${lip}" stroke-width="2.2" stroke-linejoin="round"/><path d="M107 140 Q120 146 133 140" stroke="${lip}" stroke-width="1" fill="none" opacity=".6"/>`;
    case "smirk":
      return stroke("M109 143 Q121 147 132 137");
    case "open":
      return `<ellipse cx="120" cy="144" rx="7.5" ry="7" fill="${dark}"/><ellipse cx="120" cy="148" rx="4.5" ry="2.8" fill="#ef6f86"/>`;
    case "tongue":
      return stroke("M108 138 Q120 150 132 138") + tongue("M113.5 145 Q120 160 126.5 145Z") + `<path d="M120 146 V153" stroke="#c94a63" stroke-width="1"/>`;
    case "pout":
      return `<ellipse cx="120" cy="142" rx="5.2" ry="3.8" fill="${lip}"/>`;
    case "cat":
      return stroke("M107 138 Q113.5 147 120 141 Q126.5 147 133 138", 2.3);
    case "laugh":
      return `<path d="M102 134 Q120 138 138 134 Q137 160 120 160 Q103 160 102 134Z" fill="${dark}" stroke="${lip}" stroke-width="2" stroke-linejoin="round"/><path d="M104 135 Q120 140 136 135 L135 141 Q120 145 105 141Z" fill="#fff"/><path d="M110 153 Q120 144 130 153 Q120 160 110 153Z" fill="#ef6f86"/>`;
    case "frown":
      return stroke("M109 148 Q120 138 131 148");
    case "wobbly":
      return stroke("M108 147 Q114 141 120 147 Q126 141 132 147", 2.4);
    case "scream":
      return `<path d="M104 134 H136 L132 160 H108Z" fill="${dark}" stroke="${lip}" stroke-width="2" stroke-linejoin="round"/><rect x="106" y="135" width="28" height="7" fill="#fff"/><path d="M112 156 Q120 148 128 156Z" fill="#ef6f86"/>`;
    case "gritted":
      return `<rect x="106" y="137" width="28" height="12" rx="3" fill="#fff" stroke="${lip}" stroke-width="2"/><path d="M113 137 V149 M120 137 V149 M127 137 V149 M106 143 H134" stroke="${lip}" stroke-width="1.1"/>`;
    case "kiss":
      return `<ellipse cx="120" cy="143" rx="4.4" ry="3.6" fill="${lip}"/>`;
    case "sleep":
      return `<ellipse cx="120" cy="144" rx="4.5" ry="5.5" fill="${dark}"/>`;
    case "tongue2":
      return stroke("M108 139 Q120 148 132 139") + tongue("M113 143 Q120 158 127 143Z");
    default:
      return stroke("M108 138 Q120 150 132 138");
  }
}

export function marks(ctx) {
  const list = ctx.c.marks;
  if (!list.length) return "";
  const s = ctx.skinDD;
  let out = "";
  for (const m of list) {
    if (m === "freckles") {
      const dots = [[104, 122], [110, 126], [99, 126], [96, 121], [136, 122], [130, 126], [141, 126], [144, 121], [114, 121], [126, 121]];
      out += dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.25" fill="${mix(ctx.skin, "#6b3d1f", 0.55)}"/>`).join("");
    } else if (m === "blush") {
      out += `<ellipse cx="86" cy="128" rx="9" ry="5.5" fill="#ff6f91" opacity="0.38"/><ellipse cx="154" cy="128" rx="9" ry="5.5" fill="#ff6f91" opacity="0.38"/>`;
    } else if (m === "scar") {
      out += `<path d="M138 84 L152 122" stroke="#b05058" stroke-width="2.6" stroke-linecap="round"/><path d="M141 94 l7 -3 M144 102 l7 -3 M147 110 l7 -3" stroke="#b05058" stroke-width="1.4" stroke-linecap="round"/>`;
    } else if (m === "mole") {
      out += `<circle cx="140" cy="136" r="1.9" fill="#4a2e22"/>`;
    } else if (m === "facepaint") {
      const c = ctx.accent;
      out += `<path d="M82 120 H98 M82 126 H96 M142 120 H158 M144 126 H158" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    } else if (m === "warpaint") {
      out += `<path d="M78 116 H162" stroke="${ctx.accent}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>`;
    } else if (m === "bandaid") {
      out += `<g transform="rotate(-24 142 124)"><rect x="128" y="119" width="28" height="10" rx="5" fill="#f2c9a0" stroke="#c99a70" stroke-width="1"/><rect x="138" y="119" width="8" height="10" fill="#e6b88c"/></g>`;
    } else if (m === "teardrop") {
      out += `<path d="M99 124 C94 131 95 136 99 136 C103 136 104 131 99 124Z" fill="#3f8fe0"/>`;
    } else if (m === "glitter") {
      out += star(88, 120, 3.2, "#ffe066") + star(152, 118, 2.6, "#ffe066") + star(146, 130, 2, "#fff") + star(94, 130, 2, "#fff");
    }
  }
  return out;
}
export const _unused = s => s;
