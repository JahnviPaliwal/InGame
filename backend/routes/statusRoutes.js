const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/statusController");

// Must come before "/status/:id"-style routes if any were added later.
router.get("/status/feed", ctrl.getFeedStatuses);
router.get("/status/user/:id", ctrl.getUserStatuses);
router.post("/status", ctrl.createStatus);
router.delete("/status/:id", ctrl.deleteStatus);

module.exports = router;
