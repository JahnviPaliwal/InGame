const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname).toLowerCase()}`);
  },
});

// Browsers report slightly different MIME types for the same format
// (e.g. .mp3 can be audio/mpeg or audio/mp3, .m4a can be audio/mp4 or
// audio/x-m4a), so each common format is listed under all its aliases.
const ALLOWED_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
]);
const ALLOWED_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".oga", ".webm", ".m4a", ".mp4", ".aac"]);

const uploadAudio = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    // MediaRecorder blobs can arrive as "audio/webm;codecs=opus" — compare
    // only the base type.
    const baseType = file.mimetype.split(";")[0].trim().toLowerCase();
    // Both must agree: the MIME type comes from the client, so the extension
    // check keeps a renamed non-audio file from slipping through.
    if (ALLOWED_MIME_TYPES.has(baseType) && ALLOWED_EXTENSIONS.has(ext)) cb(null, true);
    else cb(new Error("Only MP3, WAV, OGG, WebM, M4A, and AAC audio files are allowed"));
  },
}).single("audio");

module.exports = uploadAudio;
