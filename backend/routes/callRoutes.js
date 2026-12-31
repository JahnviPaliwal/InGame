const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/callController");

router.get("/calls/:conversationId", ctrl.getCallStatus);
router.post("/calls/:conversationId/join", ctrl.joinCall);
router.post("/calls/:conversationId/leave", ctrl.leaveCall);
router.post("/calls/:conversationId/signals", ctrl.sendSignal);
router.get("/calls/:conversationId/signals", ctrl.pollSignals);

module.exports = router;
