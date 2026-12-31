import { shade } from "./svgutil";

const cap = (top, side, hairline, sideY = 100) =>
  `M${120 - side} ${sideY} Q${120 - side - 4} ${top} 120 ${top - 2} Q${120 + side + 4} ${top} ${120 + side} ${sideY} Q${120 + side - 14} ${hairline} 120 ${hairline} Q${120 - side + 14} ${hairline} ${120 - side} ${sideY}Z`;

function circles(cx, cy, rx, ry, from, to, count, r, fill) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = ((from + ((to - from) * i) / (count - 1)) * Math.PI) / 180;
    out += `<circle cx="${(cx + Math.cos(a) * rx).toFixed(1)}" cy="${(cy + Math.sin(a) * ry).toFixed(1)}" r="${r}" fill="${fill}"/>`;
  }
  return out;
}

// Returns { back, front } SVG strings. `back` is drawn behind the body.
export function hairLayers(ctx) {
  const style = ctx.c.hair;
  const h = ctx.hair;
  const edge = shade(h, -0.35);
  const P = (d, extra = "") => `<path d="${d}" fill="${h}" stroke="${edge}" stroke-width="1.2" stroke-linejoin="round" ${extra}/>`;
  const mir = (d) => `<g transform="translate(240 0) scale(-1 1)">${P(d)}</g>`;
  let back = "";
  let front = "";

  switch (style) {
    case "none":
      break;
    case "buzz":
      front = P(cap(40, 52, 58), 'opacity="0.6"');
      break;
    case "short":
      front = P(cap(34, 56, 64)) + P("M64 100 L66 120 L73 110Z") + mir("M64 100 L66 120 L73 110Z");
      break;
    case "sidepart":
      front = P("M64 104 Q56 36 122 34 Q184 36 176 104 Q170 72 148 64 Q120 80 90 74 Q70 86 64 104Z") +
        `<path d="M98 50 Q108 62 100 76" stroke="${edge}" stroke-width="1.4" fill="none"/>`;
      break;
    case "quiff":
      front = P("M66 100 Q56 28 112 20 Q172 14 176 96 Q170 66 142 60 Q112 56 90 66 Q72 74 66 100Z");
      break;
    case "spiky":
      front = P("M64 102 L56 58 L76 70 L78 36 L96 58 L108 26 L120 56 L134 26 L144 58 L164 36 L164 70 L184 58 L176 102 Q168 74 120 68 Q72 74 64 102Z");
      break;
    case "afro":
      back = circles(120, 84, 70, 54, 150, 390, 14, 24, h);
      front = P(cap(30, 66, 62)) + circles(120, 70, 56, 30, 195, 345, 8, 14, h);
      break;
    case "curly":
      back = circles(120, 96, 66, 56, 140, 400, 15, 16, h);
      front = circles(120, 84, 54, 38, 190, 350, 9, 14, h) + P(cap(40, 54, 66));
      break;
    case "long":
      back = P("M54 100 Q48 28 120 26 Q192 28 186 100 L192 252 L48 252Z");
      front = P("M64 100 Q58 36 120 36 Q182 36 176 100 Q168 70 150 62 Q132 80 120 66 Q108 80 90 62 Q72 70 64 100Z");
      break;
    case "wavy":
      back = P("M54 100 Q46 28 120 26 Q194 28 186 100 Q198 140 186 170 Q178 190 190 212 Q198 232 186 252 L54 252 Q42 232 50 212 Q62 190 54 170 Q42 140 54 100Z");
      front = P("M64 100 Q58 36 120 36 Q182 36 176 100 Q168 70 150 62 Q132 80 120 66 Q108 80 90 62 Q72 70 64 100Z");
      break;
    case "bob":
      back = P("M56 100 Q50 30 120 28 Q190 30 184 100 L186 164 Q186 182 168 182 L72 182 Q54 182 54 164Z");
      front = P("M62 102 Q58 38 120 36 Q182 38 178 102 L176 78 Q120 66 64 78Z");
      break;
    case "ponytail":
      back = P("M166 66 Q216 70 212 128 Q210 170 188 192 Q198 150 176 118Z");
      front = P(cap(34, 58, 62)) + `<circle cx="170" cy="76" r="5.5" fill="#e0505a" stroke="${shade("#e0505a", -0.3)}" stroke-width="1"/>`;
      break;
    case "bun":
      front = P(cap(34, 58, 62)) + `<circle cx="120" cy="24" r="21" fill="${h}" stroke="${edge}" stroke-width="1.2"/><path d="M104 40 Q120 46 136 40" stroke="#e0505a" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      break;
    case "twinbuns":
      front = P(cap(36, 58, 62)) + `<circle cx="80" cy="32" r="16" fill="${h}" stroke="${edge}" stroke-width="1.2"/><circle cx="160" cy="32" r="16" fill="${h}" stroke="${edge}" stroke-width="1.2"/>`;
      break;
    case "mohawk":
      front = `<path d="M66 98 Q70 62 108 60 L132 60 Q170 62 174 98 Q166 74 120 70 Q74 74 66 98Z" fill="${h}" opacity="0.28"/>` +
        P("M104 66 Q100 20 120 2 Q140 20 136 66 L134 90 L106 90Z");
      break;
    case "braids": {
      back = P("M60 100 Q58 36 120 34 Q182 36 180 100 L176 150 L64 150Z");
      let braids = "";
      for (const bx of [70, 170]) {
        for (let i = 0; i < 7; i++) {
          braids += `<ellipse cx="${bx + (i % 2 ? 3 : -3)}" cy="${122 + i * 15}" rx="9" ry="8.5" fill="${h}" stroke="${edge}" stroke-width="1"/>`;
        }
        braids += `<circle cx="${bx}" cy="${230}" r="5" fill="#e0505a"/>`;
      }
      front = P(cap(34, 58, 62)) + braids;
      break;
    }
    case "pigtails":
      back = P("M60 80 Q28 92 34 150 Q38 172 56 162 Q54 130 66 106Z") + mir("M60 80 Q28 92 34 150 Q38 172 56 162 Q54 130 66 106Z");
      front = P(cap(34, 58, 62)) + `<circle cx="62" cy="84" r="5" fill="#e0505a"/><circle cx="178" cy="84" r="5" fill="#e0505a"/>`;
      break;
    case "locs": {
      let strands = "";
      for (let x = 62; x <= 178; x += 10) {
        const len = 190 + ((x * 7) % 26);
        strands += `<path d="M${x} 74 Q${x + (x - 120) * 0.12} 140 ${x + (x - 120) * 0.2} ${len}" stroke="${h}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      }
      back = strands;
      front = P(cap(34, 58, 66));
      break;
    }
    default:
      break;
  }
  return { back, front };
}

export function facialHair(ctx) {
  const style = ctx.c.facialHair;
  if (style === "none") return { under: "", over: "" };
  const h = ctx.hair;
  const edge = shade(h, -0.3);
  const P = (d, extra = "") => `<path d="${d}" fill="${h}" stroke="${edge}" stroke-width="1" stroke-linejoin="round" ${extra}/>`;
  const must = P("M103 135 Q112 127 120 132 Q128 127 137 135 Q128 140 120 137 Q112 140 103 135Z");
  switch (style) {
    case "stubble":
      return {
        under: `<path d="M70 114 Q72 170 120 172 Q168 170 170 114 Q152 144 120 142 Q88 144 70 114Z" fill="${h}" opacity="0.28" clip-path="url(#${ctx.id}f)"/>`,
        over: "",
      };
    case "mustache":
      return { under: "", over: must };
    case "handlebar":
      return { under: "", over: must + P("M103 135 Q95 138 96 128 Q99 134 106 133Z") + P("M137 135 Q145 138 144 128 Q141 134 134 133Z") };
    case "goatee":
      return { under: P("M109 148 Q120 142 131 148 Q132 166 120 174 Q108 166 109 148Z"), over: must };
    case "soulpatch":
      return { under: P("M116.5 147 Q120 145 123.5 147 L122.5 154 Q120 156 117.5 154Z"), over: "" };
    case "beard":
      return { under: P("M69 110 Q70 172 120 180 Q170 172 171 110 Q160 142 142 146 Q120 138 98 146 Q80 142 69 110Z"), over: must };
    case "full":
      return { under: P("M69 110 Q66 190 120 216 Q174 190 171 110 Q160 142 142 146 Q120 138 98 146 Q80 142 69 110Z"), over: must };
    case "sideburns":
      return { under: P("M69 92 L77 92 L79 130 L71 134Z") + P("M171 92 L163 92 L161 130 L169 134Z"), over: "" };
    default:
      return { under: "", over: "" };
  }
}

export function hat(ctx) {
  const id = ctx.c.hat;
  if (id === "none") return { back: "", front: "" };
  const c = ctx.hatC;
  const d = shade(c, -0.25);
  const l = shade(c, 0.25);
  const P = (dd, fill = c, extra = "") => `<path d="${dd}" fill="${fill}" stroke="${shade(fill, -0.35)}" stroke-width="1.2" stroke-linejoin="round" ${extra}/>`;
  const mir = (dd, fill) => `<g transform="translate(240 0) scale(-1 1)">${P(dd, fill)}</g>`;
  switch (id) {
    case "cap":
      return { back: "", front: P("M68 82 Q66 30 120 28 Q174 30 172 82Z") + P("M62 84 Q120 70 178 86 Q150 98 98 96Z", d) + `<circle cx="120" cy="29" r="3.4" fill="${d}"/>` };
    case "beanie":
      return { back: "", front: P("M68 86 Q62 26 120 24 Q178 26 172 86Z") + P("M65 74 Q120 62 175 74 L175 90 Q120 78 65 90Z", d) + `<circle cx="120" cy="19" r="9" fill="${l}" stroke="${d}" stroke-width="1.2"/>` };
    case "headphones":
    case "headset": {
      let out = `<path d="M69 112 Q66 28 120 28 Q174 28 171 112" stroke="${d}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
        `<rect x="57" y="98" width="17" height="32" rx="7" fill="${c}" stroke="${d}" stroke-width="1.5"/><rect x="166" y="98" width="17" height="32" rx="7" fill="${c}" stroke="${d}" stroke-width="1.5"/>`;
      if (id === "headset") out += `<path d="M62 128 Q66 156 96 154" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="99" cy="154" r="5" fill="${d}"/>`;
      return { back: "", front: out };
    }
    case "crown":
      return { back: "", front: P("M78 66 L82 30 L102 52 L120 24 L138 52 L158 30 L162 66Z") + `<circle cx="120" cy="38" r="3.6" fill="#e0505a"/><circle cx="96" cy="58" r="2.6" fill="#4d8fd6"/><circle cx="144" cy="58" r="2.6" fill="#4d8fd6"/>` };
    case "headband":
      return { back: "", front: P("M67 76 Q120 58 173 76 L173 88 Q120 70 67 88Z") };
    case "catears":
      return { back: "", front: `<path d="M70 108 Q66 28 120 28 Q174 28 170 108" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/>` + P("M74 66 L70 22 L104 46Z") + P("M166 66 L170 22 L136 46Z") + `<path d="M77 56 L75 34 L93 47Z" fill="#ff9db8"/><path d="M163 56 L165 34 L147 47Z" fill="#ff9db8"/>` };
    case "bandana":
      return { back: "", front: P("M65 84 Q120 56 175 84 L175 96 Q120 72 65 96Z") + P("M175 86 L194 78 L190 98 L176 96Z", d) + `<circle cx="90" cy="76" r="2" fill="#fff" opacity=".8"/><circle cx="120" cy="70" r="2" fill="#fff" opacity=".8"/><circle cx="150" cy="76" r="2" fill="#fff" opacity=".8"/>` };
    case "cowboy":
      return { back: "", front: P("M84 72 Q82 26 120 28 Q158 26 156 72Z") + `<ellipse cx="120" cy="72" rx="82" ry="13" fill="${c}" stroke="${d}" stroke-width="1.2"/><path d="M84 66 Q120 74 156 66 L156 72 Q120 80 84 72Z" fill="${d}"/><path d="M104 28 Q120 40 136 28" stroke="${d}" stroke-width="2" fill="none"/>` };
    case "tophat":
      return { back: "", front: P("M89 62 L91 12 H149 L151 62Z") + `<ellipse cx="120" cy="64" rx="64" ry="10" fill="${c}" stroke="${d}" stroke-width="1.2"/><path d="M90 52 H150 L151 62 H89Z" fill="${ctx.accent}" stroke="${d}" stroke-width="1"/>` };
    case "bunny":
      return { back: `<g transform="rotate(-12 96 40)"><ellipse cx="96" cy="14" rx="11" ry="32" fill="${c}" stroke="${d}" stroke-width="1.2"/><ellipse cx="96" cy="16" rx="5.5" ry="22" fill="#ff9db8"/></g><g transform="rotate(12 144 40)"><ellipse cx="144" cy="14" rx="11" ry="32" fill="${c}" stroke="${d}" stroke-width="1.2"/><ellipse cx="144" cy="16" rx="5.5" ry="22" fill="#ff9db8"/></g>`, front: P("M68 76 Q120 58 172 76 L172 86 Q120 68 68 86Z") };
    case "flowers": {
      const cols = ["#ff7ab8", "#ffd23f", "#ffffff", "#8ad66a", "#9b8cff"];
      let out = `<path d="M70 90 Q120 28 170 90" stroke="#4f9a4a" stroke-width="4" fill="none"/>`;
      for (let i = 0; i < 7; i++) {
        const a = ((200 + i * 23.3) * Math.PI) / 180;
        const x = 120 + Math.cos(a) * 54;
        const y = 92 + Math.sin(a) * 54;
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${cols[i % cols.length]}" stroke="#00000022" stroke-width="1"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#f6b73c"/>`;
      }
      return { back: "", front: out };
    }
    case "halo":
      return { back: "", front: `<ellipse cx="120" cy="20" rx="32" ry="8" fill="none" stroke="#f2c14e" stroke-width="5"/><ellipse cx="120" cy="20" rx="32" ry="8" fill="none" stroke="#fff3b0" stroke-width="1.6"/>` };
    case "horns":
      return { back: "", front: P("M80 58 Q56 40 64 10 Q86 30 98 54Z", c) + mir("M80 58 Q56 40 64 10 Q86 30 98 54Z", c) };
    case "beret":
      return { back: "", front: `<ellipse cx="112" cy="50" rx="56" ry="22" fill="${c}" stroke="${d}" stroke-width="1.2" transform="rotate(-8 112 50)"/><circle cx="112" cy="30" r="4" fill="${d}"/>` };
    default:
      return { back: "", front: "" };
  }
}

export function glasses(ctx) {
  const id = ctx.c.glasses;
  if (id === "none") return "";
  const c = ctx.glassesC;
  const lens = "#bfe6ff";
  const S = `stroke="${c}" stroke-width="2.6" stroke-linejoin="round"`;
  const stroke = () => `fill="none" ${S}`;
  const temples = `<path d="M82 106 L70 104 M158 106 L170 104" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
  switch (id) {
    case "round":
      return `<circle cx="99" cy="108" r="15" fill="${lens}" fill-opacity=".25" ${S}/><circle cx="141" cy="108" r="15" fill="${lens}" fill-opacity=".25" ${S}/><path d="M114 106 Q120 102 126 106" ${stroke()}/>${temples}`;
    case "square":
      return `<rect x="83" y="96" width="32" height="24" rx="6" fill="${lens}" fill-opacity=".25" ${S}/><rect x="125" y="96" width="32" height="24" rx="6" fill="${lens}" fill-opacity=".25" ${S}/><path d="M115 104 H125" ${stroke()}/>${temples}`;
    case "aviator":
      return `<path d="M83 98 H116 Q116 124 100 124 Q84 124 83 98Z" fill="${lens}" fill-opacity=".3" ${S}/><path d="M124 98 H157 Q156 124 140 124 Q124 124 124 98Z" fill="${lens}" fill-opacity=".3" ${S}/><path d="M116 101 Q120 98 124 101" ${stroke()}/>${temples}`;
    case "sunglasses":
      return `<path d="M81 97 H117 Q117 123 99 123 Q81 123 81 97Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M123 97 H159 Q159 123 141 123 Q123 123 123 97Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M117 100 Q120 97 123 100" ${stroke()}/>${temples}<path d="M86 101 L96 101 M128 101 L138 101" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>`;
    case "pixel":
      return `<rect x="78" y="98" width="38" height="12" fill="${c}"/><rect x="124" y="98" width="38" height="12" fill="${c}"/><rect x="116" y="98" width="8" height="5" fill="${c}"/><rect x="78" y="98" width="8" height="4" fill="#fff" opacity=".85"/><rect x="124" y="98" width="8" height="4" fill="#fff" opacity=".85"/><path d="M78 100 L68 98 M162 100 L172 98" stroke="${c}" stroke-width="3"/>`;
    case "vr":
      return `<path d="M66 108 L58 108 M174 108 L182 108" stroke="${shade(c, 0.2)}" stroke-width="7" stroke-linecap="round"/><path d="M70 94 H170 Q174 94 174 100 V124 Q174 132 166 132 H134 Q124 132 120 126 Q116 132 106 132 H74 Q66 132 66 124 V100 Q66 94 70 94Z" fill="${c}" stroke="${shade(c, -0.4)}" stroke-width="1.5"/><path d="M78 102 H112 M128 102 H162" stroke="#fff" stroke-width="2.6" opacity=".35" stroke-linecap="round"/>`;
    case "monocle":
      return `<circle cx="141" cy="108" r="15" fill="${lens}" fill-opacity=".25" ${S}/><path d="M154 118 Q170 150 164 190" stroke="${c}" stroke-width="1.4" fill="none"/>`;
    case "eyepatch":
      return `<path d="M72 96 L128 98 M170 86 L152 100" stroke="#14161f" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M128 100 Q126 122 142 122 Q158 122 156 100 Q142 90 128 100Z" fill="#14161f"/>`;
    default:
      return "";
  }
}

export function neckwear(ctx) {
  const id = ctx.c.neck;
  if (id === "none") return "";
  const sh = ctx.build.sh;
  const top = sh - 22;
  const acc = ctx.accent;
  switch (id) {
    case "chain":
      return `<path d="M94 ${top - 2} Q120 ${top + 34} 146 ${top - 2}" stroke="#f2c14e" stroke-width="2.6" fill="none"/><circle cx="120" cy="${top + 28}" r="6" fill="#f2c14e" stroke="#b8862a" stroke-width="1"/>`;
    case "choker":
      return `<path d="M${120 - ctx.build.nw} 168 Q120 180 ${120 + ctx.build.nw} 168" stroke="#16181f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="120" cy="177" r="3" fill="#f2c14e"/>`;
    case "scarf":
      return `<path d="M${120 - ctx.build.nw - 8} 172 Q120 196 ${120 + ctx.build.nw + 8} 172 L${120 + ctx.build.nw + 10} 190 Q120 212 ${120 - ctx.build.nw - 10} 190Z" fill="${acc}" stroke="${shade(acc, -0.35)}" stroke-width="1.2"/><path d="M134 188 L142 226 L128 222 L124 194Z" fill="${shade(acc, -0.12)}" stroke="${shade(acc, -0.35)}" stroke-width="1.2"/>`;
    case "dogtags":
      return `<path d="M96 ${top - 2} Q120 ${top + 40} 144 ${top - 2}" stroke="#aeb7c2" stroke-width="2" fill="none"/><rect x="108" y="${top + 24}" width="12" height="18" rx="5" fill="#cfd6df" stroke="#8b94a3" transform="rotate(-8 114 ${top + 33})"/><rect x="120" y="${top + 26}" width="12" height="18" rx="5" fill="#cfd6df" stroke="#8b94a3" transform="rotate(8 126 ${top + 35})"/>`;
    case "bowtie":
      return `<path d="M120 ${top + 4} L98 ${top - 6} L98 ${top + 14}Z M120 ${top + 4} L142 ${top - 6} L142 ${top + 14}Z" fill="${acc}" stroke="${shade(acc, -0.35)}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="120" cy="${top + 4}" r="4.5" fill="${shade(acc, -0.2)}"/>`;
    default:
      return "";
  }
}
