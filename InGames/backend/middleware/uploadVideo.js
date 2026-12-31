const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const EXTENSIONS = { "video/mp4": ".mp4", "video/webm": ".webm" };
// The first bytes must match the declared type.
const LOOKS_LIKE = {
  "video/mp4": (b) => b.subarray(4, 8).toString() === "ftyp",
  "video/webm": (b) => b.subarray(0, 4).toString("hex") === "1a45dfa3",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    // "-video" tells these apart from .webm voice notes.
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-video${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) return cb(null, true);
    cb(Object.assign(new Error("Only MP4 and WebM videos are allowed"), { statusCode: 400 }));
  },
}).single("video");

function uploadVideo(req, res, next) {
  upload(req, res, (err) => {
    if (err?.code === "LIMIT_FILE_SIZE") return res.status(400).json({ message: "Videos must be 50MB or smaller" });
    next(err);
  });
}

async function verifyVideo(req, res, next) {
  if (!req.file) return res.status(400).json({ message: "No video file was uploaded" });
  try {
    const handle = await fs.promises.open(req.file.path, "r");
    const { buffer } = await handle.read(Buffer.alloc(12), 0, 12, 0);
    await handle.close();
    if (LOOKS_LIKE[req.file.mimetype](buffer)) return res.status(201).json({ url: `/uploads/${req.file.filename}` });
    await fs.promises.unlink(req.file.path);
    res.status(400).json({ message: "That file isn't a real MP4 or WebM video" });
  } catch (err) {
    next(err);
  }
}

module.exports = [uploadVideo, verifyVideo];
