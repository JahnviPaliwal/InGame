const Status = require("../models/Status");
const User = require("../models/User");

const AUTHOR_FIELDS = "name photoUrl";

// POST /api/status { type, content, backgroundColor? }
async function createStatus(req, res, next) {
  try {
    const { type, content, backgroundColor } = req.body;
    if (!type || !["image", "text"].includes(type)) {
      return res.status(400).json({ message: "type must be 'image' or 'text'" });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ message: "content is required" });
    }

    const status = await Status.create({
      user: req.userId,
      type,
      content: content.trim(),
      backgroundColor: type === "text" ? backgroundColor : undefined,
    });
    await status.populate("user", AUTHOR_FIELDS);

    res.status(201).json(status);
  } catch (err) {
    next(err);
  }
}

// GET /api/status/feed — one entry per person with an active status,
// covering the mock user themselves plus everyone they follow. This
// powers the story tray at the top of the feed.
async function getFeedStatuses(req, res, next) {
  try {
    const me = await User.findById(req.userId, "following");
    const userIds = [req.userId, ...(me?.following || []).map((id) => id.toString())];

    const statuses = await Status.find({ user: { $in: userIds } })
      .sort({ createdAt: -1 })
      .populate("user", AUTHOR_FIELDS);

    const byUser = new Map();
    for (const status of statuses) {
      const uid = status.user._id.toString();
      if (!byUser.has(uid)) {
        byUser.set(uid, { user: status.user, statuses: [] });
      }
      byUser.get(uid).statuses.push(status);
    }

    // Oldest-first within each user's own set (so viewing plays in the order posted),
    // but the tray itself is ordered by most-recently-posted user first.
    const result = Array.from(byUser.values()).map((entry) => ({
      user: entry.user,
      statuses: entry.statuses.slice().reverse(),
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
}

// GET /api/status/user/:id — a specific person's active statuses, shown
// when you open their profile or tap their story ring.
async function getUserStatuses(req, res, next) {
  try {
    const statuses = await Status.find({ user: req.params.id })
      .sort({ createdAt: 1 })
      .populate("user", AUTHOR_FIELDS);
    res.json(statuses);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/status/:id — remove your own status early
async function deleteStatus(req, res, next) {
  try {
    const status = await Status.findById(req.params.id);
    if (!status) return res.status(404).json({ message: "Status not found" });
    if (status.user.toString() !== req.userId) {
      return res.status(403).json({ message: "You can only delete your own status" });
    }
    await status.deleteOne();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { createStatus, getFeedStatuses, getUserStatuses, deleteStatus };
