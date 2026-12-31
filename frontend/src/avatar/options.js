// Everything the avatar studio can pick from. The renderer treats these ids
// as the only valid values (anything else falls back to the default), so
// stored configs can never inject markup — colors are checked separately.

const o = (id, label) => ({ id, label });

export const BUILDS = [o("slim", "Slim"), o("average", "Average"), o("broad", "Broad"), o("athletic", "Athletic"), o("soft", "Soft")];
export const FACE_SHAPES = [o("oval", "Oval"), o("round", "Round"), o("square", "Square"), o("heart", "Heart"), o("long", "Long")];
export const EYES = [
  o("round", "Round"), o("almond", "Almond"), o("wide", "Wide"), o("narrow", "Narrow"), o("sleepy", "Sleepy"),
  o("big", "Anime"), o("cat", "Cat"), o("lashes", "Lashes"), o("dot", "Dots"),
];
export const BROWS = [o("none", "None"), o("thin", "Thin"), o("soft", "Soft"), o("arched", "Arched"), o("straight", "Straight"), o("thick", "Thick"), o("bushy", "Bushy")];
export const NOSES = [o("none", "None"), o("small", "Small"), o("button", "Button"), o("long", "Long"), o("wide", "Wide"), o("pointed", "Pointed"), o("snub", "Snub")];
export const MOUTHS = [
  o("smile", "Smile"), o("neutral", "Neutral"), o("grin", "Grin"), o("smirk", "Smirk"),
  o("open", "Open"), o("tongue", "Tongue"), o("pout", "Pout"), o("cat", "Cat"),
];
export const HAIR = [
  o("none", "Bald"), o("buzz", "Buzz"), o("short", "Short"), o("sidepart", "Side part"), o("quiff", "Quiff"),
  o("spiky", "Spiky"), o("afro", "Afro"), o("curly", "Curly"), o("long", "Long"), o("wavy", "Wavy"),
  o("bob", "Bob"), o("ponytail", "Ponytail"), o("bun", "Bun"), o("twinbuns", "Twin buns"), o("mohawk", "Mohawk"),
  o("braids", "Braids"), o("pigtails", "Pigtails"), o("locs", "Locs"),
];
export const FACIAL_HAIR = [
  o("none", "None"), o("stubble", "Stubble"), o("mustache", "Mustache"), o("handlebar", "Handlebar"),
  o("goatee", "Goatee"), o("soulpatch", "Soul patch"), o("beard", "Beard"), o("full", "Long beard"), o("sideburns", "Sideburns"),
];
export const GLASSES = [
  o("none", "None"), o("round", "Round"), o("square", "Square"), o("aviator", "Aviator"), o("sunglasses", "Shades"),
  o("pixel", "Pixel shades"), o("vr", "VR headset"), o("monocle", "Monocle"), o("eyepatch", "Eyepatch"),
];
export const HATS = [
  o("none", "None"), o("cap", "Cap"), o("beanie", "Beanie"), o("headphones", "Headphones"), o("headset", "Gaming headset"),
  o("crown", "Crown"), o("headband", "Headband"), o("catears", "Cat ears"), o("bandana", "Bandana"), o("cowboy", "Cowboy"),
  o("tophat", "Top hat"), o("bunny", "Bunny ears"), o("flowers", "Flower crown"), o("halo", "Halo"), o("horns", "Horns"), o("beret", "Beret"),
];
export const EARRINGS = [o("none", "None"), o("studs", "Studs"), o("hoops", "Hoops"), o("dangle", "Dangle")];
export const NECKWEAR = [o("none", "None"), o("chain", "Chain"), o("choker", "Choker"), o("scarf", "Scarf"), o("dogtags", "Dog tags"), o("bowtie", "Bow tie")];
export const MARKS = [
  o("freckles", "Freckles"), o("blush", "Blush"), o("scar", "Scar"), o("mole", "Beauty mark"), o("facepaint", "Face paint"),
  o("warpaint", "War paint"), o("bandaid", "Band-aid"), o("teardrop", "Teardrop"), o("glitter", "Glitter"),
];
export const OUTFITS = [
  o("tshirt", "T-shirt"), o("vneck", "V-neck"), o("tank", "Tank top"), o("polo", "Polo"), o("hoodie", "Hoodie"),
  o("sweater", "Sweater"), o("jacket", "Jacket"), o("suit", "Suit"), o("jersey", "Jersey"), o("formal", "Formal"), o("kimono", "Kimono"),
];
export const COSTUMES = [
  o("none", "No costume"), o("knight", "Knight"), o("ninja", "Ninja"), o("astronaut", "Astronaut"), o("wizard", "Wizard"),
  o("pirate", "Pirate"), o("cyberpunk", "Cyberpunk"), o("superhero", "Superhero"), o("samurai", "Samurai"),
  o("chef", "Chef"), o("doctor", "Doctor"), o("viking", "Viking"), o("vampire", "Vampire"),
];
export const BACKGROUND_STYLES = [o("solid", "Solid"), o("gradient", "Gradient"), o("dots", "Dots"), o("rays", "Rays"), o("grid", "Grid"), o("none", "Transparent")];

// Suggested colors for a costume (applied when you pick one, still editable).
export const COSTUME_COLORS = {
  knight: { outfitColor: "#9aa5b1", accentColor: "#c8352f" },
  ninja: { outfitColor: "#23262f", accentColor: "#d63b3b" },
  astronaut: { outfitColor: "#eef1f6", accentColor: "#3a74ff" },
  wizard: { outfitColor: "#5b3ea8", accentColor: "#f4c542" },
  pirate: { outfitColor: "#8c2f2f", accentColor: "#e8c94a" },
  cyberpunk: { outfitColor: "#161a2e", accentColor: "#19f0ff" },
  superhero: { outfitColor: "#2f5fe0", accentColor: "#e53b3b" },
  samurai: { outfitColor: "#2b2f45", accentColor: "#d6a73a" },
  chef: { outfitColor: "#f7f7f5", accentColor: "#d33a3a" },
  doctor: { outfitColor: "#f4f7fa", accentColor: "#2fa7a0" },
  viking: { outfitColor: "#7a5230", accentColor: "#e8dcc8" },
  vampire: { outfitColor: "#1a1220", accentColor: "#b3162d" },
};

export const SKIN_TONES = [
  "#fbe3d0", "#f5d0b0", "#e8b890", "#d9a077", "#c68863", "#b0714c", "#8d5a3b", "#6f442b", "#53321f", "#3b2315",
  "#f3c9c0", "#d7c4e8", "#a8d8c0", "#9ec5ef", "#8fd16a", "#f2a65a",
];
export const HAIR_COLORS = [
  "#0f0c0a", "#2b1d14", "#3b2a1e", "#5a3a22", "#8a5a2b", "#b57a3a", "#d9a441", "#f0d28a", "#c9c9cf", "#f5f5f5",
  "#9b2d20", "#d2451e", "#2f6fe0", "#19b5d6", "#2fb36a", "#8a4be0", "#e0509b", "#ff7ab8",
];
export const EYE_COLORS = ["#2b1d14", "#4a3426", "#7a5230", "#6b8e4e", "#3f8f6b", "#4d8fd6", "#6aa7e0", "#8b94a3", "#8a4be0", "#d6453d", "#f0b429", "#19e0ff"];
export const CLOTH_COLORS = [
  "#4f6df5", "#2f5fe0", "#19b5d6", "#2fb36a", "#8bc34a", "#f4c542", "#f2a65a", "#e8553d", "#d6336c", "#8a4be0",
  "#23262f", "#4b5563", "#9ca3af", "#f5f5f5", "#7a5230", "#5b3ea8",
];
export const BG_COLORS = [
  "#dbe7ff", "#d9f2e6", "#fde6c8", "#fbd5e5", "#e6dcfb", "#cdeef3", "#fff3b0", "#c9d1dc", "#2b3042", "#0f1220", "#e8553d", "#4f6df5",
];

export const DEFAULT_AVATAR = {
  skin: "#e8b890",
  build: "average",
  faceShape: "oval",
  eyes: "round",
  eyeColor: "#4a3426",
  brows: "soft",
  nose: "small",
  mouth: "smile",
  hair: "short",
  hairColor: "#3b2a1e",
  facialHair: "none",
  glasses: "none",
  glassesColor: "#222a38",
  hat: "none",
  hatColor: "#4f6df5",
  earrings: "none",
  neck: "none",
  marks: [],
  outfit: "hoodie",
  outfitColor: "#4f6df5",
  accentColor: "#f5f5f5",
  costume: "none",
  background: "#dbe7ff",
  backgroundStyle: "gradient",
};

// Sticker pack: each one is the avatar with an expression/pose applied.
export const STICKERS = [
  { id: "happy", label: "Happy" },
  { id: "lol", label: "LOL" },
  { id: "love", label: "Love" },
  { id: "cool", label: "Cool" },
  { id: "wink", label: "Wink" },
  { id: "angry", label: "Angry" },
  { id: "sad", label: "Sad" },
  { id: "wow", label: "Wow" },
  { id: "sleepy", label: "Sleepy" },
  { id: "gg", label: "GG" },
  { id: "think", label: "Hmm" },
  { id: "oops", label: "Oops" },
  { id: "hi", label: "Hi!" },
  { id: "ok", label: "OK" },
  { id: "tilt", label: "Tilted" },
  { id: "win", label: "Win!" },
];
export const STICKER_GRID = 4; // sprite sheet is 4x4
