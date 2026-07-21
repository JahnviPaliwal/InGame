// A single generic endpoint used by both the post composer and the
// comment composer — upload a file, get back a URL to attach. Actual
// storage is just the local disk here (see middleware/uploadImage.js);
// a real deployment would swap this for S3/Cloudinary/etc. without the
// callers needing to change at all.
function uploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No image file was uploaded" });
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
}

// Chat attachments accept any file type — this derives a coarse "kind"
// from the mimetype prefix so the chat UI knows whether to render an
// <img>, <video>, <audio>, or a generic file chip.
function uploadChatFile(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No file was uploaded" });
  }

  const mimeType = req.file.mimetype || "";
  let type = "file";
  if (mimeType.startsWith("image/")) type = "image";
  else if (mimeType.startsWith("video/")) type = "video";
  else if (mimeType.startsWith("audio/")) type = "audio";

  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    name: req.file.originalname,
    mimeType,
    type,
  });
}

module.exports = { uploadImage, uploadChatFile };
