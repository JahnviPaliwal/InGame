import { STICKER_GRID } from "../../avatar/options";

// One cell of a sticker sprite sheet (4 x 4), shown at a fixed size so every
// sticker looks the same wherever it appears.
export default function StickerImage({ sticker, size = 112, className = "" }) {
  if (!sticker?.sheet) return null;
  const col = sticker.index % STICKER_GRID;
  const row = Math.floor(sticker.index / STICKER_GRID);
  const pct = (v) => (STICKER_GRID > 1 ? (v / (STICKER_GRID - 1)) * 100 : 0);
  return (
    <div
      role="img"
      aria-label="Sticker"
      className={className}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${sticker.sheet})`,
        backgroundSize: `${STICKER_GRID * 100}% ${STICKER_GRID * 100}%`,
        backgroundPosition: `${pct(col)}% ${pct(row)}%`,
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}
