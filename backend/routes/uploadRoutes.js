const express = require("express");
const router = express.Router();
const uploadImageMiddleware = require("../middleware/uploadImage");
const uploadChatFileMiddleware = require("../middleware/uploadChatFile");
const { uploadImage, uploadChatFile } = require("../controllers/uploadController");

router.post("/uploads/image", uploadImageMiddleware, uploadImage);
router.post("/uploads/file", uploadChatFileMiddleware, uploadChatFile);

module.exports = router;
