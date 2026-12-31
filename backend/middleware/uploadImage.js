const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif" };
const SIGNATURES = { "image/jpeg": ["ffd8ff"], "image/png": ["89504e470d0a1a0a"], "image/gif": ["474946383761", "474946383961"] };

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    // Extension comes from the allowed type, never from the uploaded name.
    cb(null, `${unique}${EXTENSIONS[file.mimetype]}`);
  },
});

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/gif"]);

const uploadImage = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG, and GIF images are allowed"));
  },
}).single("image");

// The declared type is just a claim, so check the file's first bytes too.
async function verifyImage(req, res, next) {
  if (!req.file) return next();
  try {
    const handle = await fs.promises.open(req.file.path, "r");
    const { buffer } = await handle.read(Buffer.alloc(8), 0, 8, 0);
    await handle.close();
    const head = buffer.toString("hex");
    if (SIGNATURES[req.file.mimetype].some((sig) => head.startsWith(sig))) return next();
    await fs.promises.unlink(req.file.path);
    res.status(400).json({ message: "That file isn't a real JPG, PNG, or GIF" });
  } catch (err) {
    next(err);
  }
}

module.exports = [uploadImage, verifyImage];
