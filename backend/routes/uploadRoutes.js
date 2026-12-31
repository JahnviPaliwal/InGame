const express = require("express");
const router = express.Router();
const uploadImageMiddleware = require("../middleware/uploadImage");
const uploadAudioMiddleware = require("../middleware/uploadAudio");
const uploadVideoMiddleware = require("../middleware/uploadVideo");
const { uploadImage, uploadAudio } = require("../controllers/uploadController");

router.post("/uploads/image", uploadImageMiddleware, uploadImage);
router.post("/uploads/audio", uploadAudioMiddleware, uploadAudio);

router.post("/uploads/video", uploadVideoMiddleware);

module.exports = router;
