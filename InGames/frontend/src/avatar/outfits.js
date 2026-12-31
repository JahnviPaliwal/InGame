import { shade } from "./svgutil";

const skinPatch = (ctx, d, stroke) =>
  `<path d="${d}" fill="${ctx.skin}" stroke="${stroke || ctx.skinD}" stroke-width="1.2" stroke-linejoin="round"/>`;
const baseTorso = (ctx, fill) =>
  `<path d="${ctx.torso}" fill="${fill}" stroke="${shade(fill, -0.38)}" stroke-width="1.5" stroke-linejoin="round"/>`;
const clip = (ctx, inner) => `<g clip-path="url(#${ctx.id}t)">${inner}</g>`;

// ---- regular outfits -------------------------------------------------------
// Each returns { behind?, body } using ctx.oc (main) and ctx.ac (accent).
export function outfit(ctx) {
  const { hw, sh } = ctx.build;
  const top = sh - 22;
  const oc = ctx.oc;
  const ac = ctx.ac;
  const edge = shade(oc, -0.32);
  const crewD = `M97 ${top} Q120 ${top + 22} 143 ${top}Z`;

  switch (ctx.c.outfit) {
    case "tshirt":
      return { body: baseTorso(ctx, oc) + skinPatch(ctx, crewD) + `<path d="M97 ${top} Q120 ${top + 22} 143 ${top}" stroke="${edge}" stroke-width="3" fill="none"/>` };
    case "vneck":
      return { body: baseTorso(ctx, oc) + skinPatch(ctx, `M99 ${top} L120 ${top + 36} L141 ${top}Z`) + `<path d="M99 ${top} L120 ${top + 36} L141 ${top}" stroke="${edge}" stroke-width="3" fill="none" stroke-linejoin="round"/>` };
    case "tank": {
      const l = 120 - hw * 0.55;
      const r = 120 + hw * 0.55;
      return {
        body:
          baseTorso(ctx, ctx.skin) +
          `<path d="M${l} 282 V${sh + 8} Q${l} ${sh - 12} 90 ${top - 4} L98 ${top + 10} Q120 ${top + 40} 142 ${top + 10} L150 ${top - 4} Q${r} ${sh - 12} ${r} ${sh + 8} V282Z" fill="${oc}" stroke="${edge}" stroke-width="1.5" stroke-linejoin="round"/>`,
      };
    }
    case "polo":
      return {
        body:
          baseTorso(ctx, oc) + skinPatch(ctx, `M99 ${top} L120 ${top + 22} L141 ${top}Z`) +
          `<path d="M97 ${top - 2} L108 ${top + 18} L120 ${top + 22} L112 ${top + 4}Z" fill="${shade(oc, 0.18)}" stroke="${edge}" stroke-width="1.2"/><path d="M143 ${top - 2} L132 ${top + 18} L120 ${top + 22} L128 ${top + 4}Z" fill="${shade(oc, 0.18)}" stroke="${edge}" stroke-width="1.2"/>` +
          `<path d="M120 ${top + 22} V${top + 62}" stroke="${edge}" stroke-width="2"/><circle cx="120" cy="${top + 34}" r="2" fill="${ac}"/><circle cx="120" cy="${top + 48}" r="2" fill="${ac}"/>`,
      };
    case "hoodie":
      return {
        behind: `<path d="M64 ${top + 24} Q60 140 120 140 Q180 140 176 ${top + 24}Z" fill="${shade(oc, -0.22)}" stroke="${edge}" stroke-width="1.5"/>`,
        body:
          baseTorso(ctx, oc) +
          skinPatch(ctx, `M99 ${top} Q120 ${top + 20} 141 ${top}Z`) +
          `<path d="M96 ${top - 1} Q120 ${top + 26} 144 ${top - 1}" stroke="${shade(oc, -0.3)}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
          `<path d="M108 ${top + 14} L106 ${top + 50} M132 ${top + 14} L134 ${top + 50}" stroke="${ac}" stroke-width="2.4" stroke-linecap="round"/><circle cx="106" cy="${top + 52}" r="3" fill="${ac}"/><circle cx="134" cy="${top + 52}" r="3" fill="${ac}"/>` +
          clip(ctx, `<path d="M${120 - hw * 0.7} 262 L${120 + hw * 0.7} 262 L${120 + hw * 0.8} 290 L${120 - hw * 0.8} 290Z" fill="${shade(oc, -0.14)}" stroke="${edge}" stroke-width="1.2"/>`),
      };
    case "sweater":
      return {
        body:
          baseTorso(ctx, oc) + skinPatch(ctx, `M98 ${top} Q120 ${top + 18} 142 ${top}Z`) +
          `<path d="M95 ${top - 1} Q120 ${top + 24} 145 ${top - 1}" stroke="${shade(oc, 0.14)}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
          clip(ctx, `<rect x="0" y="${top + 40}" width="240" height="8" fill="${ac}" opacity=".9"/><rect x="0" y="${top + 54}" width="240" height="4" fill="${ac}" opacity=".9"/><path d="M0 270 H240" stroke="${shade(oc, -0.2)}" stroke-width="10"/>`),
      };
    case "jacket":
      return {
        body:
          baseTorso(ctx, oc) +
          `<path d="M104 ${top} L120 ${top + 34} L136 ${top}Z" fill="${ac}" stroke="${edge}" stroke-width="1.2"/>` +
          skinPatch(ctx, `M110 ${top} L120 ${top + 14} L130 ${top}Z`) +
          `<path d="M96 ${top - 2} L108 ${top + 6} L120 ${top + 40} L96 ${top + 26}Z" fill="${shade(oc, 0.12)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/><path d="M144 ${top - 2} L132 ${top + 6} L120 ${top + 40} L144 ${top + 26}Z" fill="${shade(oc, 0.12)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M120 ${top + 40} V282" stroke="${edge}" stroke-width="2.4"/>`,
      };
    case "suit":
      return {
        body:
          baseTorso(ctx, oc) +
          `<path d="M103 ${top} L120 ${top + 50} L137 ${top}Z" fill="#f6f6f4" stroke="${edge}" stroke-width="1"/>` +
          skinPatch(ctx, `M112 ${top} L120 ${top + 10} L128 ${top}Z`) +
          `<path d="M116 ${top + 8} L124 ${top + 8} L127 ${top + 58} L120 ${top + 66} L113 ${top + 58}Z" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1"/>` +
          `<path d="M96 ${top - 2} L104 ${top} L120 ${top + 56} L100 ${top + 72} L82 ${top + 44}Z" fill="${shade(oc, 0.1)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/><path d="M144 ${top - 2} L136 ${top} L120 ${top + 56} L140 ${top + 72} L158 ${top + 44}Z" fill="${shade(oc, 0.1)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>`,
      };
    case "jersey":
      return {
        body:
          baseTorso(ctx, oc) +
          clip(ctx, `<rect x="${120 - hw}" y="${sh}" width="14" height="80" fill="${ac}"/><rect x="${120 + hw - 14}" y="${sh}" width="14" height="80" fill="${ac}"/>`) +
          skinPatch(ctx, `M101 ${top} L120 ${top + 26} L139 ${top}Z`) +
          `<path d="M101 ${top} L120 ${top + 26} L139 ${top}" stroke="${ac}" stroke-width="4" fill="none" stroke-linejoin="round"/>` +
          `<text x="120" y="${top + 82}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="40" fill="${ac}">7</text>`,
      };
    case "formal":
      return {
        body:
          baseTorso(ctx, oc) + skinPatch(ctx, `M90 ${top} Q120 ${top + 52} 150 ${top}Z`) +
          Array.from({ length: 7 }, (_, i) => {
            const t = i / 6;
            const x = 96 + t * 48;
            const y = top + 6 + Math.sin(t * Math.PI) * 28;
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#f7f1e6" stroke="#cfc6b2" stroke-width=".6"/>`;
          }).join("") +
          `<path d="M90 ${top} Q120 ${top + 52} 150 ${top}" stroke="${edge}" stroke-width="2" fill="none"/>`,
      };
    case "kimono":
      return {
        body:
          baseTorso(ctx, oc) +
          `<path d="M96 ${top} L142 ${top + 78}" stroke="${ac}" stroke-width="13" stroke-linecap="butt"/><path d="M144 ${top} L102 ${top + 70}" stroke="${shade(ac, -0.12)}" stroke-width="13" stroke-linecap="butt"/>` +
          skinPatch(ctx, `M104 ${top} L120 ${top + 30} L136 ${top}Z`) +
          clip(ctx, `<rect x="0" y="262" width="240" height="30" fill="${ac}"/><rect x="0" y="262" width="240" height="3" fill="${shade(ac, -0.3)}"/>`),
      };
    default:
      return { body: baseTorso(ctx, oc) + skinPatch(ctx, crewD) };
  }
}

// ---- costumes --------------------------------------------------------------
const star5 = (cx, cy, r, fill) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (-90 + i * 36) * (Math.PI / 180);
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad).toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
};

export function costume(ctx) {
  const id = ctx.c.costume;
  const { hw, sh } = ctx.build;
  const top = sh - 22;
  const oc = ctx.oc;
  const ac = ctx.ac;
  const edge = shade(oc, -0.38);
  const lighter = shade(oc, 0.14);
  const out = { behind: "", body: "", underFace: "", overFace: "", head: "", headBack: "", hidesHair: false, hidesFacialHair: false, hidesHat: true };

  switch (id) {
    case "knight":
      out.hidesHair = true;
      out.body =
        baseTorso(ctx, oc) + `<path d="M96 ${top} Q120 ${top + 18} 144 ${top}" stroke="${shade(oc, -0.28)}" stroke-width="9" fill="none"/>` +
        clip(ctx, `<rect x="104" y="${top + 28}" width="32" height="70" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1.2"/><path d="M${120 - hw} 252 Q120 268 ${120 + hw} 252" stroke="${edge}" stroke-width="2.5" fill="none"/><path d="M120 ${top + 14} V282" stroke="${lighter}" stroke-width="3"/>`) +
        [-1, 1].map((s) => `<ellipse cx="${120 + s * hw * 0.8}" cy="${sh + 8}" rx="27" ry="18" fill="${shade(oc, 0.08)}" stroke="${edge}" stroke-width="1.6"/><path d="M${120 + s * hw * 0.8 - 18} ${sh + 4} Q${120 + s * hw * 0.8} ${sh - 4} ${120 + s * hw * 0.8 + 18} ${sh + 4}" stroke="${lighter}" stroke-width="2" fill="none"/>`).join("") +
        skinPatch(ctx, `M104 ${top} Q120 ${top + 10} 136 ${top}Z`);
      out.head =
        `<path d="M58 106 Q54 22 120 20 Q186 22 182 106 L168 106 Q168 52 120 50 Q72 52 72 106Z" fill="${oc}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M58 106 L74 106 L80 146 L64 136Z" fill="${shade(oc, 0.06)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/><path d="M182 106 L166 106 L160 146 L176 136Z" fill="${shade(oc, 0.06)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<path d="M120 22 Q152 -8 186 12 Q154 12 134 40Z" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1.2"/><path d="M84 40 Q120 30 156 40" stroke="${lighter}" stroke-width="3" fill="none"/>`;
      break;
    case "ninja":
      out.hidesHair = true;
      out.hidesFacialHair = true;
      out.body =
        baseTorso(ctx, oc) + skinPatch(ctx, `M104 ${top} Q120 ${top + 12} 136 ${top}Z`, "#0000") +
        clip(ctx, `<path d="M${120 - hw} ${sh + 20} L${120 + hw * 0.3} 290" stroke="${ac}" stroke-width="10"/><path d="M${120 + hw} ${sh + 20} L${120 - hw * 0.3} 290" stroke="${ac}" stroke-width="10"/>`);
      out.head =
        `<path d="M56 114 Q52 22 120 20 Q188 22 184 114 L172 116 Q170 82 120 80 Q70 82 68 116Z" fill="${oc}" stroke="${edge}" stroke-width="1.5"/>` +
        `<rect x="62" y="56" width="116" height="14" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1.2"/><rect x="104" y="57" width="32" height="12" rx="2" fill="#cfd6df" stroke="#8b94a3" stroke-width="1"/>`;
      out.overFace = `<path d="M66 118 Q120 108 174 118 L176 154 Q120 196 64 154Z" fill="${oc}" stroke="${edge}" stroke-width="1.5"/><path d="M70 126 Q120 118 170 126" stroke="${lighter}" stroke-width="1.5" fill="none" opacity=".6"/>`;
      break;
    case "astronaut":
      out.body =
        baseTorso(ctx, oc) + skinPatch(ctx, `M104 ${top} Q120 ${top + 8} 136 ${top}Z`, "#0000") +
        `<rect x="96" y="${top + 38}" width="48" height="24" rx="5" fill="#2b3350" stroke="#9aa3b5" stroke-width="1.5"/><circle cx="108" cy="${top + 50}" r="3.4" fill="#3ddc84"/><circle cx="120" cy="${top + 50}" r="3.4" fill="${ac}"/><circle cx="132" cy="${top + 50}" r="3.4" fill="#ffb02e"/>` +
        `<rect x="${120 - hw * 0.62}" y="${top + 34}" width="24" height="16" rx="2" fill="${ac}" stroke="#fff" stroke-width="1"/>` +
        `<ellipse cx="120" cy="${top + 4}" rx="46" ry="12" fill="#d5d9e2" stroke="#9aa3b5" stroke-width="2"/>`;
      out.head =
        `<circle cx="120" cy="108" r="76" fill="#bfe3ff" fill-opacity="0.2" stroke="#eef1f6" stroke-width="8"/><circle cx="120" cy="108" r="80" fill="none" stroke="#9aa3b5" stroke-width="1.2"/>` +
        `<path d="M66 70 Q84 42 122 36" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`;
      break;
    case "wizard": {
      let stars = "";
      [[-40, 40], [34, 52], [-20, 78], [48, 84], [0, 62]].forEach(([dx, dy]) => (stars += star5(120 + dx, top + dy, 5, ac)));
      out.body = baseTorso(ctx, oc) + clip(ctx, stars) + `<path d="M104 ${top} L120 ${top + 40} L136 ${top}Z" fill="${shade(oc, 0.25)}" stroke="${edge}" stroke-width="1.2"/>` + skinPatch(ctx, `M110 ${top} Q120 ${top + 12} 130 ${top}Z`);
      out.head =
        `<path d="M84 76 Q98 34 116 4 Q136 0 144 14 Q130 22 134 40 Q152 56 158 76Z" fill="${oc}" stroke="${edge}" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<ellipse cx="120" cy="76" rx="78" ry="14" fill="${oc}" stroke="${edge}" stroke-width="1.5"/><path d="M85 66 Q120 78 157 66 L158 76 Q120 88 84 76Z" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1"/>` +
        star5(116, 44, 8, ac);
      break;
    }
    case "pirate":
      out.body =
        baseTorso(ctx, "#f1e8d4") +
        `<path d="M${120 - hw} 282 L${120 - hw} ${sh + 30} Q${120 - hw} ${sh} ${120 - hw * 0.6} ${sh - 6} L99 ${top} L116 ${top + 40} L110 282Z" fill="${oc}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<path d="M${120 + hw} 282 L${120 + hw} ${sh + 30} Q${120 + hw} ${sh} ${120 + hw * 0.6} ${sh - 6} L141 ${top} L124 ${top + 40} L130 282Z" fill="${oc}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
        skinPatch(ctx, `M104 ${top} L120 ${top + 36} L136 ${top}Z`) +
        [0, 1, 2].map((i) => `<circle cx="${i % 2 ? 98 : 99}" cy="${top + 56 + i * 8}" r="2.4" fill="${ac}"/>`).join("") +
        `<path d="M110 ${top + 14} L130 ${top + 20} M110 ${top + 24} L130 ${top + 30}" stroke="#8a7a5a" stroke-width="1.4"/>`;
      out.head = `<path d="M65 84 Q120 54 175 84 L175 96 Q120 70 65 96Z" fill="${oc}" stroke="${edge}" stroke-width="1.4"/><path d="M175 86 L196 78 L190 100 L176 97Z" fill="${shade(oc, -0.12)}" stroke="${edge}" stroke-width="1.2"/><circle cx="120" cy="70" r="6" fill="#f5f5f5"/><path d="M117 68 h6 M120 66 v8" stroke="${oc}" stroke-width="1.2"/>`;
      out.overFace = `<path d="M72 96 L128 98 M170 86 L152 100" stroke="#14161f" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M128 100 Q126 122 142 122 Q158 122 156 100 Q142 90 128 100Z" fill="#14161f"/>`;
      break;
    case "cyberpunk": {
      const glow = `stroke="${ac}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
      out.body =
        baseTorso(ctx, oc) + skinPatch(ctx, `M104 ${top} Q120 ${top + 8} 136 ${top}Z`, "#0000") +
        clip(ctx, `<path d="M${120 - hw * 0.62} ${sh - 4} V290" ${glow}/><path d="M${120 + hw * 0.62} ${sh - 4} V290" ${glow}/><path d="M104 ${top + 32} L120 ${top + 24} L136 ${top + 32} V${top + 52} L120 ${top + 60} L104 ${top + 52}Z" ${glow}/><path d="M${120 - hw} ${sh + 36} H${120 - hw * 0.62} M${120 + hw} ${sh + 36} H${120 + hw * 0.62}" ${glow}/>`) +
        `<path d="M94 ${top} Q120 ${top + 14} 146 ${top}" stroke="${ac}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      out.head =
        `<rect x="66" y="96" width="108" height="24" rx="12" fill="${ac}" fill-opacity="0.88" stroke="${shade(ac, -0.4)}" stroke-width="1.5"/><path d="M78 103 H152" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
        [120 - ctx.face.w - 1, 120 + ctx.face.w + 1].map((x) => `<circle cx="${x}" cy="114" r="6.5" fill="${oc}" stroke="${ac}" stroke-width="2.4"/>`).join("");
      break;
    }
    case "superhero":
      out.behind = `<path d="M${120 - hw - 26} 284 L${120 - hw + 6} ${sh - 8} Q120 ${sh - 34} ${120 + hw - 6} ${sh - 8} L${120 + hw + 26} 284Z" fill="${ac}" stroke="${shade(ac, -0.4)}" stroke-width="1.5"/>`;
      out.body =
        baseTorso(ctx, oc) + skinPatch(ctx, `M104 ${top} Q120 ${top + 14} 136 ${top}Z`) +
        `<circle cx="120" cy="${top + 46}" r="17" fill="${ac}" stroke="${shade(ac, -0.4)}" stroke-width="1.4"/>` + star5(120, top + 46, 11, "#fff") +
        `<rect x="${120 - hw}" y="268" width="${hw * 2}" height="16" fill="#f4c542" stroke="#b8862a" stroke-width="1.2"/>`;
      out.underFace = `<path d="M69 98 Q96 86 120 98 Q144 86 171 98 L169 121 Q144 128 120 114 Q96 128 71 121Z" fill="${ac}" stroke="${shade(ac, -0.4)}" stroke-width="1.4" stroke-linejoin="round"/>`;
      break;
    case "samurai":
      out.body =
        baseTorso(ctx, oc) +
        `<path d="M98 ${top} L140 ${top + 78}" stroke="${ac}" stroke-width="5" opacity=".9"/><path d="M142 ${top} L102 ${top + 70}" stroke="${ac}" stroke-width="5" opacity=".9"/>` +
        skinPatch(ctx, `M104 ${top} L120 ${top + 26} L136 ${top}Z`) +
        [-1, 1].map((s) => [0, 1, 2].map((i) => `<rect x="${120 + s * hw * 0.78 - 24}" y="${sh - 4 + i * 11}" width="48" height="11" rx="3" fill="${shade(oc, 0.08 * (3 - i))}" stroke="${ac}" stroke-width="1.6"/>`).join("")).join("");
      out.head = `<rect x="62" y="68" width="116" height="11" fill="#f6f6f4" stroke="#bbb" stroke-width="1"/><circle cx="120" cy="73.5" r="6.5" fill="#d33a3a"/><path d="M178 70 L196 64 M178 77 L198 80" stroke="#f6f6f4" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case "chef":
      out.hidesHair = true;
      out.body =
        baseTorso(ctx, oc) + skinPatch(ctx, `M101 ${top} Q120 ${top + 14} 139 ${top}Z`) +
        `<path d="M100 ${top} L120 ${top + 26} L140 ${top}Z" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1.2" stroke-linejoin="round"/>` +
        [0, 1, 2].map((i) => `<circle cx="108" cy="${top + 38 + i * 14}" r="3" fill="#cfd6df" stroke="#8b94a3"/><circle cx="132" cy="${top + 38 + i * 14}" r="3" fill="#cfd6df" stroke="#8b94a3"/>`).join("") +
        `<path d="M120 ${top + 26} V282" stroke="${edge}" stroke-width="1.5"/>`;
      out.head = `<path d="M76 68 Q54 52 68 30 Q80 6 104 20 Q120 2 136 20 Q160 6 172 30 Q186 52 164 68Z" fill="#fbfbf9" stroke="#c9ccd2" stroke-width="1.5" stroke-linejoin="round"/><rect x="77" y="62" width="86" height="18" rx="3" fill="#fbfbf9" stroke="#c9ccd2" stroke-width="1.5"/>`;
      break;
    case "doctor":
      out.body =
        baseTorso(ctx, oc) +
        `<path d="M104 ${top} L120 ${top + 40} L136 ${top}Z" fill="${ac}" stroke="${shade(ac, -0.35)}" stroke-width="1"/>` +
        skinPatch(ctx, `M111 ${top} Q120 ${top + 12} 129 ${top}Z`) +
        `<path d="M96 ${top - 2} L106 ${top + 4} L120 ${top + 52} L96 ${top + 34}Z" fill="${shade(oc, -0.04)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/><path d="M144 ${top - 2} L134 ${top + 4} L120 ${top + 52} L144 ${top + 34}Z" fill="${shade(oc, -0.04)}" stroke="${edge}" stroke-width="1.4" stroke-linejoin="round"/>` +
        `<path d="M98 ${top + 2} Q90 ${top + 58} 120 ${top + 62} Q150 ${top + 58} 142 ${top + 2}" stroke="#2d2d33" stroke-width="3" fill="none"/><circle cx="120" cy="${top + 64}" r="7" fill="#cfd6df" stroke="#6b7280" stroke-width="1.6"/>` +
        `<rect x="${120 + hw * 0.4}" y="${top + 56}" width="26" height="22" rx="2" fill="none" stroke="${edge}" stroke-width="1.4"/><path d="M${120 + hw * 0.4 + 8} ${top + 50} V${top + 62}" stroke="#d33a3a" stroke-width="2.4"/>`;
      out.head = `<path d="M70 80 Q120 60 170 80" stroke="#cfd6df" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="120" cy="68" r="11" fill="#e8edf3" stroke="#6b7280" stroke-width="1.6"/><circle cx="120" cy="68" r="4" fill="#9aa3b5"/>`;
      break;
    case "viking": {
      out.hidesHair = true;
      let fur = "";
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) fur += `<circle cx="${(120 + s * (hw * 0.45 + i * hw * 0.13)).toFixed(1)}" cy="${(top + 4 + i * 3).toFixed(1)}" r="${14 - i}" fill="${ac}" stroke="${shade(ac, -0.3)}" stroke-width="1"/>`;
      out.body =
        baseTorso(ctx, oc) + skinPatch(ctx, `M101 ${top} Q120 ${top + 16} 139 ${top}Z`) +
        `<path d="M${120 - hw} 262 H${120 + hw}" stroke="#3c2a18" stroke-width="12"/><rect x="108" y="256" width="24" height="14" fill="#cfd6df" stroke="#6b7280" stroke-width="1.4"/>` + fur +
        `<path d="M96 ${top - 2} Q120 ${top + 20} 144 ${top - 2}" stroke="${ac}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
      out.head =
        `<path d="M70 72 Q38 56 42 18 Q64 38 86 66Z" fill="${ac}" stroke="${shade(ac, -0.4)}" stroke-width="1.4"/><path d="M170 72 Q202 56 198 18 Q176 38 154 66Z" fill="${ac}" stroke="${shade(ac, -0.4)}" stroke-width="1.4"/>` +
        `<path d="M66 92 Q64 30 120 28 Q176 30 174 92 Q120 76 66 92Z" fill="#9aa5b1" stroke="#5c6672" stroke-width="1.6"/><path d="M66 86 Q120 70 174 86 L174 94 Q120 78 66 94Z" fill="#6b7480" stroke="#4a525c" stroke-width="1.2"/><path d="M117 74 H123 V104 H117Z" fill="#8791a0" stroke="#4a525c" stroke-width="1"/>`;
      break;
    }
    case "vampire":
      out.behind =
        `<path d="M${120 - hw + 2} ${sh + 2} L50 104 L100 186Z" fill="${oc}" stroke="${shade(oc, 0.2)}" stroke-width="1.4"/><path d="M${120 - hw + 12} ${sh} L66 128 L96 188Z" fill="${ac}"/>` +
        `<path d="M${120 + hw - 2} ${sh + 2} L190 104 L140 186Z" fill="${oc}" stroke="${shade(oc, 0.2)}" stroke-width="1.4"/><path d="M${120 + hw - 12} ${sh} L174 128 L144 188Z" fill="${ac}"/>`;
      out.body =
        baseTorso(ctx, oc) + `<path d="M102 ${top} L120 ${top + 46} L138 ${top}Z" fill="#f4f1f1" stroke="#999" stroke-width="1"/>` + skinPatch(ctx, `M110 ${top} L120 ${top + 14} L130 ${top}Z`) +
        `<path d="M120 ${top + 12} L111 ${top + 28} L120 ${top + 40} L129 ${top + 28}Z" fill="${ac}" stroke="${shade(ac, -0.4)}" stroke-width="1"/>` +
        `<path d="M96 ${top - 2} L104 ${top} L120 ${top + 50} L86 ${top + 40}Z" fill="${shade(oc, 0.08)}" stroke="${shade(oc, 0.3)}" stroke-width="1"/><path d="M144 ${top - 2} L136 ${top} L120 ${top + 50} L154 ${top + 40}Z" fill="${shade(oc, 0.08)}" stroke="${shade(oc, 0.3)}" stroke-width="1"/>`;
      out.overFace = `<path d="M111 141 L114.5 153 L118 141Z M122 141 L125.5 153 L129 141Z" fill="#fff" stroke="#bbb" stroke-width=".6"/>`;
      out.hidesHat = false;
      break;
    default:
      return null;
  }
  return out;
}
