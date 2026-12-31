const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/followController");

router.get("/follow/requests", ctrl.listIncoming);
router.post("/follow/requests/:id/accept", ctrl.acceptRequest);
router.post("/follow/requests/:id/decline", ctrl.declineRequest);
router.delete("/follow/followers/:userId", ctrl.removeFollower);

module.exports = router;
