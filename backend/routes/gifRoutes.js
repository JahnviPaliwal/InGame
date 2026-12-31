const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/gifController");

router.get("/gifs/status", ctrl.status);
router.get("/gifs/search", ctrl.search);
router.get("/gifs/trending", ctrl.trending);

module.exports = router;
