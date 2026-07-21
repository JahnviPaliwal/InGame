const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/jobController");
const uploadResume = require("../middleware/upload");

router.get("/jobs", ctrl.listJobs);
router.get("/jobs/:id", ctrl.getJobById);
router.post("/jobs", ctrl.createJob);

// multipart/form-data (resume file + text fields)
router.post("/apply", uploadResume, ctrl.applyToJob);

router.post("/message-request", ctrl.createMessageRequest);

module.exports = router;
