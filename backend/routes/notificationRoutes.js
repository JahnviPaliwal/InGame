const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/notificationController");

router.get("/notifications", ctrl.listNotifications);
router.get("/notifications/unread-count", ctrl.unreadCount);
router.post("/notifications/read-all", ctrl.markAllRead);
router.post("/notifications/:id/read", ctrl.markRead);

module.exports = router;
