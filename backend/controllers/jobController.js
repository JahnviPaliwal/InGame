const Job = require("../models/Job");
const Application = require("../models/Application");
const MessageRequest = require("../models/MessageRequest");

const POSTER_FIELDS = "name headline photoUrl";

async function listJobs(req, res, next) {
  try {
    const { q, category } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 10);

    const filter = {};
    if (q) {
      const regex = new RegExp(q, "i");
      filter.$or = [{ game: regex }, { description: regex }, { eventType: regex }];
    }
    if (category) filter.category = category;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ postedAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate("postedBy", POSTER_FIELDS),
      Job.countDocuments(filter),
    ]);

    res.json({
      data: jobs,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

async function getJobById(req, res, next) {
  try {
    const job = await Job.findById(req.params.id).populate("postedBy", POSTER_FIELDS);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    next(err);
  }
}

async function applyToJob(req, res, next) {
  try {
    const job = await Job.findById(req.body.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const resumeUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    const application = await Application.create({
      job: job._id,
      user: req.userId,
      resumeUrl,
      coverLetter: req.body.coverLetter,
      phone: req.body.phone,
      email: req.body.email,
    });

    res.status(201).json({
      message:
        job.category === "quick-call" ? "You're in! The poster has been notified." : "Registration submitted successfully.",
      application,
    });
  } catch (err) {
    next(err);
  }
}

async function createMessageRequest(req, res, next) {
  try {
    const job = await Job.findById(req.body.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (!req.body.message || !req.body.message.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    const messageRequest = await MessageRequest.create({
      job: job._id,
      user: req.userId,
      message: req.body.message.trim(),
    });

    res.status(201).json({ message: "Message request sent successfully.", messageRequest });
  } catch (err) {
    next(err);
  }
}

async function createJob(req, res, next) {
  try {
    const { category, game, gameIcon, languages, description } = req.body;

    if (!category || !["quick-call", "event"].includes(category)) {
      return res.status(400).json({ message: "category must be either 'quick-call' or 'event'" });
    }
    if (!game || !game.trim()) {
      return res.status(400).json({ message: "game is required" });
    }
    if (!Array.isArray(languages) || languages.length === 0) {
      return res.status(400).json({ message: "At least one language is required" });
    }

    const base = { postedBy: req.userId, category, game: game.trim(), gameIcon, languages, description };

    let job;
    if (category === "quick-call") {
      const { playersNeeded, gameLink, timingType, scheduledDay, scheduledTime } = req.body;
      if (!timingType || !["immediate", "scheduled"].includes(timingType)) {
        return res.status(400).json({ message: "timingType must be 'immediate' or 'scheduled'" });
      }
      if (timingType === "scheduled" && (!scheduledDay || !scheduledTime)) {
        return res.status(400).json({ message: "scheduledDay and scheduledTime are required for a scheduled call" });
      }

      job = await Job.create({
        ...base,
        playersNeeded: playersNeeded || undefined,
        gameLink,
        timingType,
        scheduledDay: timingType === "scheduled" ? scheduledDay : undefined,
        scheduledTime: timingType === "scheduled" ? scheduledTime : undefined,
      });
    } else {
      const { eventType, sponsor, venueType, venueLocation, eligibility, eventDate } = req.body;
      if (!venueType || !["Online", "Offline"].includes(venueType)) {
        return res.status(400).json({ message: "venueType must be 'Online' or 'Offline'" });
      }

      job = await Job.create({
        ...base,
        eventType: eventType || "Tournament",
        sponsor,
        venueType,
        venueLocation,
        eligibility,
        eventDate: eventDate || undefined,
      });
    }

    await job.populate("postedBy", POSTER_FIELDS);
    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
}

module.exports = { listJobs, getJobById, createJob, applyToJob, createMessageRequest };
