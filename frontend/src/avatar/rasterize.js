import { renderAvatarSvg } from "./render";
import { STICKERS, STICKER_GRID } from "./options";

function svgToImage(svg) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't draw the avatar"));
    };
    img.src = url;
  });
}

const toBlob = (canvas) =>
  new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't export the image"))), "image/png"));

// Profile picture: the avatar on its background, square PNG.
export async function renderProfilePng(config, size = 512) {
  const svg = renderAvatarSvg(config, { view: "profile", size });
  const img = await svgToImage(svg);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d").drawImage(img, 0, 0, size, size);
  return toBlob(canvas);
}

// All stickers packed into one transparent PNG sprite sheet (4 x 4 cells), so
// saving an avatar is a single upload and sending a sticker just references a
// cell of that sheet.
export async function renderStickerSheet(config, cell = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = cell * STICKER_GRID;
  canvas.height = cell * STICKER_GRID;
  const ctx = canvas.getContext("2d");
  const images = await Promise.all(
    STICKERS.map((s) => svgToImage(renderAvatarSvg(config, { view: "sticker", expression: s.id, size: cell })))
  );
  images.forEach((img, i) => {
    ctx.drawImage(img, (i % STICKER_GRID) * cell, Math.floor(i / STICKER_GRID) * cell, cell, cell);
  });
  return toBlob(canvas);
}
