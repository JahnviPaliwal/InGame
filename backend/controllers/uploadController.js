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

function uploadAudio(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "No audio file was uploaded" });
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
}

module.exports = { uploadImage, uploadAudio };
