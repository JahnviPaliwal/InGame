import {
  DEFAULT_AVATAR, BUILDS, FACE_SHAPES, EYES, BROWS, NOSES, MOUTHS, HAIR, FACIAL_HAIR, GLASSES, HATS, EARRINGS, NECKWEAR, MARKS,
  OUTFITS, COSTUMES, COSTUME_COLORS, SKIN_TONES, HAIR_COLORS, EYE_COLORS, CLOTH_COLORS, BG_COLORS, BACKGROUND_STYLES,
} from "./options";

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const ids = (list) => list.map((o) => o.id);

export function randomAvatar() {
  const costume = Math.random() < 0.25 ? rand(ids(COSTUMES).filter((c) => c !== "none")) : "none";
  const base = {
    ...DEFAULT_AVATAR,
    skin: rand(SKIN_TONES.slice(0, 10)),
    build: rand(ids(BUILDS)),
    faceShape: rand(ids(FACE_SHAPES)),
    eyes: rand(ids(EYES)),
    eyeColor: rand(EYE_COLORS),
    brows: rand(ids(BROWS)),
    nose: rand(ids(NOSES)),
    mouth: rand(ids(MOUTHS)),
    hair: rand(ids(HAIR)),
    hairColor: rand(HAIR_COLORS),
    facialHair: Math.random() < 0.3 ? rand(ids(FACIAL_HAIR)) : "none",
    glasses: Math.random() < 0.3 ? rand(ids(GLASSES)) : "none",
    hat: Math.random() < 0.25 ? rand(ids(HATS)) : "none",
    hatColor: rand(CLOTH_COLORS),
    earrings: Math.random() < 0.25 ? rand(ids(EARRINGS)) : "none",
    neck: Math.random() < 0.2 ? rand(ids(NECKWEAR)) : "none",
    marks: Math.random() < 0.4 ? [rand(ids(MARKS))] : [],
    outfit: rand(ids(OUTFITS)),
    outfitColor: rand(CLOTH_COLORS),
    accentColor: rand(CLOTH_COLORS),
    background: rand(BG_COLORS),
    backgroundStyle: rand(ids(BACKGROUND_STYLES).filter((s) => s !== "none")),
    costume,
  };
  return costume === "none" ? base : { ...base, ...COSTUME_COLORS[costume] };
}

// One-click looks. Each is a partial config applied on top of the current
// avatar's face/skin so "Space explorer" still looks like *you*.
export const PRESETS = [
  { id: "cyber", label: "Cyberpunk hacker", prompt: "cyberpunk hacker with neon hair", patch: { costume: "cyberpunk", ...COSTUME_COLORS.cyberpunk, hair: "spiky", hairColor: "#ff7ab8", background: "#0f1220", backgroundStyle: "grid", earrings: "studs" } },
  { id: "wizard", label: "Forest wizard", prompt: "wise wizard with a long white beard", patch: { costume: "wizard", ...COSTUME_COLORS.wizard, facialHair: "full", hair: "long", hairColor: "#f5f5f5", brows: "bushy", background: "#d9f2e6", backgroundStyle: "rays" } },
  { id: "astro", label: "Space explorer", prompt: "astronaut", patch: { costume: "astronaut", ...COSTUME_COLORS.astronaut, background: "#0f1220", backgroundStyle: "dots" } },
  { id: "ninja", label: "Street ninja", prompt: "ninja", patch: { costume: "ninja", ...COSTUME_COLORS.ninja, background: "#c9d1dc", backgroundStyle: "gradient" } },
  { id: "knight", label: "Medieval knight", prompt: "knight in armor", patch: { costume: "knight", ...COSTUME_COLORS.knight, background: "#fde6c8", backgroundStyle: "rays" } },
  { id: "pirate", label: "Pirate captain", prompt: "pirate with a beard", patch: { costume: "pirate", ...COSTUME_COLORS.pirate, facialHair: "beard", earrings: "hoops", background: "#cdeef3", backgroundStyle: "gradient" } },
  { id: "viking", label: "Viking warrior", prompt: "viking", patch: { costume: "viking", ...COSTUME_COLORS.viking, facialHair: "full", hair: "braids", hairColor: "#d9a441", background: "#c9d1dc", backgroundStyle: "gradient" } },
  { id: "hero", label: "Superhero", prompt: "superhero", patch: { costume: "superhero", ...COSTUME_COLORS.superhero, build: "athletic", background: "#fff3b0", backgroundStyle: "rays" } },
  { id: "pro", label: "Pro gamer", prompt: "pro gamer with a headset in a jersey", patch: { costume: "none", outfit: "jersey", outfitColor: "#8a4be0", accentColor: "#f5f5f5", hat: "headset", hatColor: "#23262f", background: "#2b3042", backgroundStyle: "grid" } },
  { id: "stream", label: "Chill streamer", prompt: "streamer in a hoodie with a beanie and headphones", patch: { costume: "none", outfit: "hoodie", outfitColor: "#e0509b", hat: "headphones", hatColor: "#23262f", background: "#e6dcfb", backgroundStyle: "dots", marks: ["blush"] } },
  { id: "rock", label: "Rockstar", prompt: "rockstar with a mohawk and sunglasses", patch: { costume: "none", hair: "mohawk", hairColor: "#2f6fe0", glasses: "sunglasses", outfit: "jacket", outfitColor: "#23262f", accentColor: "#e8553d", earrings: "hoops", background: "#e8553d", backgroundStyle: "rays" } },
  { id: "royal", label: "Royalty", prompt: "royal with a crown", patch: { costume: "none", hat: "crown", hatColor: "#f4c542", outfit: "formal", outfitColor: "#5b3ea8", neck: "chain", background: "#e6dcfb", backgroundStyle: "gradient" } },
  { id: "chef", label: "Master chef", prompt: "chef", patch: { costume: "chef", ...COSTUME_COLORS.chef, facialHair: "mustache", background: "#fde6c8", backgroundStyle: "solid" } },
  { id: "doc", label: "Doctor", prompt: "doctor", patch: { costume: "doctor", ...COSTUME_COLORS.doctor, glasses: "round", background: "#d9f2e6", backgroundStyle: "gradient" } },
  { id: "vamp", label: "Vampire", prompt: "vampire", patch: { costume: "vampire", ...COSTUME_COLORS.vampire, skin: "#fbe3d0", hair: "sidepart", hairColor: "#0f0c0a", background: "#2b3042", backgroundStyle: "rays" } },
  { id: "samurai", label: "Samurai", prompt: "samurai", patch: { costume: "samurai", ...COSTUME_COLORS.samurai, hair: "bun", hairColor: "#0f0c0a", background: "#fbd5e5", backgroundStyle: "gradient" } },
];

// ---- text prompt → avatar --------------------------------------------------
// A keyword matcher, not an AI model: it understands the words below and
// leaves everything else untouched. Colors work as "pink hair", "green eyes",
// "blue background", "tan skin", "red hoodie".
const COLOR_WORDS = {
  black: "#0f0c0a", brown: "#5a3a22", blonde: "#d9a441", blond: "#d9a441", golden: "#d9a441", red: "#d2451e", ginger: "#d2451e",
  white: "#f5f5f5", silver: "#c9c9cf", grey: "#9ca3af", gray: "#9ca3af", blue: "#2f6fe0", pink: "#ff7ab8", green: "#2fb36a",
  purple: "#8a4be0", violet: "#8a4be0", orange: "#f2a65a", yellow: "#f4c542", teal: "#19b5d6", cyan: "#19e0ff", turquoise: "#19b5d6", navy: "#2b3042",
};
const SKIN_WORDS = {
  pale: "#fbe3d0", fair: "#f5d0b0", light: "#f5d0b0", tan: "#d9a077", olive: "#c68863", brown: "#b0714c", dark: "#6f442b", deep: "#53321f", ebony: "#3b2315",
  green: "#8fd16a", blue: "#9ec5ef", purple: "#d7c4e8", pink: "#f3c9c0", orange: "#f2a65a",
};
const HAIR_WORDS = [
  ["twin buns", "twinbuns"], ["buns", "twinbuns"], ["bald", "none"], ["buzz", "buzz"], ["pompadour", "quiff"], ["quiff", "quiff"], ["side part", "sidepart"],
  ["spiky", "spiky"], ["afro", "afro"], ["curly", "curly"], ["wavy", "wavy"], ["bob", "bob"], ["ponytail", "ponytail"], ["bun", "bun"],
  ["mohawk", "mohawk"], ["braid", "braids"], ["pigtail", "pigtails"], ["dreadlock", "locs"], ["locs", "locs"],
];
const SIMPLE = [
  // [field, [[keyword, id], ...]]
  ["build", [["slim", "slim"], ["skinny", "slim"], ["thin", "slim"], ["broad", "broad"], ["buff", "broad"], ["big", "broad"], ["athletic", "athletic"], ["muscular", "athletic"], ["strong", "athletic"], ["soft", "soft"], ["curvy", "soft"]]],
  ["faceShape", [["round face", "round"], ["square jaw", "square"], ["square face", "square"], ["heart face", "heart"], ["long face", "long"], ["oval face", "oval"]]],
  ["eyes", [["anime eyes", "big"], ["big eyes", "big"], ["cat eyes", "cat"], ["sleepy", "sleepy"], ["narrow eyes", "narrow"], ["wide eyes", "wide"], ["lashes", "lashes"]]],
  ["facialHair", [["long beard", "full"], ["handlebar", "handlebar"], ["mustache", "mustache"], ["moustache", "mustache"], ["goatee", "goatee"], ["stubble", "stubble"], ["sideburns", "sideburns"], ["beard", "beard"]]],
  ["glasses", [["sunglasses", "sunglasses"], ["shades", "sunglasses"], ["pixel", "pixel"], ["vr", "vr"], ["monocle", "monocle"], ["eyepatch", "eyepatch"], ["aviator", "aviator"], ["glasses", "round"]]],
  ["hat", [["cowboy", "cowboy"], ["top hat", "tophat"], ["bunny", "bunny"], ["cat ears", "catears"], ["flower crown", "flowers"], ["halo", "halo"], ["horns", "horns"], ["beret", "beret"], ["bandana", "bandana"], ["headband", "headband"], ["headset", "headset"], ["headphones", "headphones"], ["beanie", "beanie"], ["crown", "crown"], ["cap", "cap"]]],
  ["earrings", [["hoop", "hoops"], ["earring", "studs"]]],
  ["neck", [["dog tag", "dogtags"], ["bow tie", "bowtie"], ["bowtie", "bowtie"], ["choker", "choker"], ["scarf", "scarf"], ["necklace", "chain"], ["chain", "chain"]]],
  ["outfit", [["hoodie", "hoodie"], ["t-shirt", "tshirt"], ["tshirt", "tshirt"], ["tank", "tank"], ["polo", "polo"], ["sweater", "sweater"], ["jacket", "jacket"], ["suit", "suit"], ["jersey", "jersey"], ["formal", "formal"], ["dress", "formal"], ["kimono", "kimono"]]],
  ["mouth", [["tongue", "tongue"], ["smirk", "smirk"], ["grin", "grin"], ["pout", "pout"]]],
];
const MARK_WORDS = [["freckle", "freckles"], ["blush", "blush"], ["scar", "scar"], ["beauty mark", "mole"], ["mole", "mole"], ["face paint", "facepaint"], ["war paint", "warpaint"], ["band-aid", "bandaid"], ["bandaid", "bandaid"], ["glitter", "glitter"]];
const BG_STYLE_WORDS = [["rays", "rays"], ["sunburst", "rays"], ["dots", "dots"], ["grid", "grid"], ["gradient", "gradient"]];

const COLOR_RE = Object.keys(COLOR_WORDS).join("|");

export function promptToAvatar(text, current = DEFAULT_AVATAR) {
  const t = ` ${String(text || "").toLowerCase().replace(/[^a-z0-9\-\s]/g, " ")} `;
  let next = { ...current };
  const applied = [];
  const note = (label) => applied.push(label);

  // Costumes first (they also set matching colors).
  for (const c of COSTUMES) {
    if (c.id !== "none" && t.includes(` ${c.id} `) || (c.id === "astronaut" && t.includes(" space suit "))) {
      next = { ...next, costume: c.id, ...COSTUME_COLORS[c.id] };
      note(c.label);
      break;
    }
  }
  if (/ no costume /.test(t)) next.costume = "none";

  let hairMatched = false;
  for (const [kw, id] of HAIR_WORDS) {
    if (t.includes(` ${kw}`)) {
      next.hair = id;
      note(id === "none" ? "bald" : `${kw} hair`);
      hairMatched = true;
      break;
    }
  }
  if (!hairMatched) {
    // "long hair", "long pink hair", "short curly hair"
    const len = t.match(/\b(long|short)\b(?: \w+){0,2} hair/);
    if (len) { next.hair = len[1]; note(`${len[1]} hair`); }
  }
  if (/\blong\b(?: \w+)? beard/.test(t)) { next.facialHair = "full"; note("long beard"); }
  for (const [field, pairs] of SIMPLE) {
    for (const [kw, id] of pairs) {
      if (field === "facialHair" && next.facialHair === "full" && id === "beard") continue;
      if (t.includes(` ${kw}`)) {
        if (field === "outfit" && next.costume !== "none" && !/ no costume /.test(t)) break;
        next[field] = id;
        note(kw);
        break;
      }
    }
  }
  const marks = [...next.marks];
  for (const [kw, id] of MARK_WORDS) if (t.includes(kw) && !marks.includes(id)) { marks.push(id); note(kw); }
  next.marks = marks.slice(0, 6);

  const colorBefore = (target) => {
    const m = t.match(new RegExp(`\\b(${COLOR_RE})(?:\\s+|-)(?:colou?red\\s+)?${target}\\b`));
    return m ? m[1] : null;
  };
  const hairColor = colorBefore("hair(?:ed)?") || (t.match(new RegExp(`hair (?:is|in) (${COLOR_RE})`)) || [])[1];
  if (hairColor) { next.hairColor = COLOR_WORDS[hairColor]; note(`${hairColor} hair`); }
  // Beards share the hair color, so "ginger beard" colors it too (unless hair already got a color).
  const beardColor = !hairColor && (t.match(new RegExp(`\\b(${COLOR_RE})(?: \\w+)? (?:beard|mustache|moustache|goatee)\\b`)) || [])[1];
  if (beardColor) { next.hairColor = COLOR_WORDS[beardColor]; note(`${beardColor} facial hair`); }
  const eyeColor = colorBefore("eyes?");
  if (eyeColor) { next.eyeColor = COLOR_WORDS[eyeColor]; note(`${eyeColor} eyes`); }
  const bgColor = colorBefore("background") || (t.match(new RegExp(`\\bon an? (${COLOR_RE})\\b`)) || [])[1];
  if (bgColor) { next.background = COLOR_WORDS[bgColor]; if (next.backgroundStyle === "none") next.backgroundStyle = "gradient"; note(`${bgColor} background`); }
  for (const [kw, id] of BG_STYLE_WORDS) if (t.includes(` ${kw}`)) { next.backgroundStyle = id; note(`${kw} background`); break; }

  const skinPhrase = t.match(/\b([a-z]+)(?:\s+toned)?\s+skin\b/);
  if (skinPhrase && SKIN_WORDS[skinPhrase[1]]) { next.skin = SKIN_WORDS[skinPhrase[1]]; note(`${skinPhrase[1]} skin`); }
  else {
    for (const w of ["pale", "fair", "tan", "olive", "ebony"]) if (t.includes(` ${w} `)) { next.skin = SKIN_WORDS[w]; note(`${w} skin`); break; }
  }

  // "red hoodie", "purple jersey", ... → outfit color; "<color> hat/cap/beanie" → hat color
  const outfitColor = t.match(new RegExp(`\\b(${COLOR_RE}) (?:hoodie|t-shirt|tshirt|tank|polo|sweater|jacket|suit|jersey|dress|kimono|robe|armor)\\b`));
  if (outfitColor) { next.outfitColor = COLOR_WORDS[outfitColor[1]]; note(`${outfitColor[1]} outfit`); }
  const hatColor = t.match(new RegExp(`\\b(${COLOR_RE}) (?:hat|cap|beanie|beret|bandana|headband|headset|headphones|crown)\\b`));
  if (hatColor) { next.hatColor = COLOR_WORDS[hatColor[1]]; note(`${hatColor[1]} headwear`); }

  return { avatar: next, applied: [...new Set(applied)] };
}

export const PROMPT_EXAMPLES = [
  "tall athletic woman with long pink hair, green eyes, freckles and sunglasses",
  "friendly wizard with a long white beard on a purple background",
  "pro gamer in a red jersey with a headset and curly black hair",
  "bald viking with a ginger beard and a scar",
];
