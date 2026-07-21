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

// Chat attachments are intentionally unrestricted by type (photos, GIFs,
// videos, voice notes, arbitrary files) — just capped in size. Coarse
// "kind" (image/video/audio/file) is derived from the mimetype prefix
// in the controller so the UI knows how to render each attachment.
const uploadChatFile = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
}).single("file");

module.exports = uploadChatFile;
