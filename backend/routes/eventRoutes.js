const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/eventController");

router.get("/events", ctrl.listEvents);
router.post("/events", ctrl.createEvent);
router.get("/events/:id", ctrl.getEvent);
router.delete("/events/:id", ctrl.deleteEvent);

router.post("/events/:id/invite", ctrl.inviteToEvent);

// Join requests ("Apply")
router.post("/events/:id/requests", ctrl.applyToEvent);
router.delete("/events/:id/requests/mine", ctrl.withdrawRequest);
router.get("/events/:id/requests", ctrl.listRequests);
router.post("/events/:id/requests/:requestId/approve", ctrl.approveRequest);
router.post("/events/:id/requests/:requestId/decline", ctrl.declineRequest);

module.exports = router;
