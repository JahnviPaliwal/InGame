const Notification = require("../models/Notification");
const JoinRequest = require("../models/JoinRequest");

const USER_CARD = "name headline photoUrl";

// GET /api/notifications?limit=
async function listNotifications(req, res, next) {
  try {
    const limit = Math.min(50, parseInt(req.query.limit) || 30);
    const [items, unreadCount] = await Promise.all([
      Notification.find({ user: req.userId, type: { $nin: ["friend_request", "friend_accepted"] } })
        .sort({ updatedAt: -1 })
        .limit(limit)
        .populate("actor", USER_CARD)
        .populate("event", "_id")
        .populate("followRequest", "recipient"),
      Notification.countDocuments({ user: req.userId, read: false, type: { $nin: ["friend_request", "friend_accepted"] } }),
    ]);

    // "N people applied" is always counted fresh from the requests.
    const eventIds = items.filter((n) => n.type === "join_request" && n.event).map((n) => n.event._id);
    const pendingByEvent = {};
    if (eventIds.length > 0) {
      const grouped = await JoinRequest.aggregate([
        { $match: { event: { $in: eventIds }, status: "pending" } },
        { $group: { _id: "$event", n: { $sum: 1 } } },
      ]);
      for (const g of grouped) pendingByEvent[String(g._id)] = g.n;
    }

    res.json({
      unreadCount,
      data: items.map((n) => ({
        _id: n._id,
        type: n.type,
        read: n.read,
        createdAt: n.updatedAt,
        actor: n.actor || null,
        eventId: n.event ? n.event._id : null,
        eventTitle: n.eventTitle,
        pendingCount: n.type === "join_request" && n.event ? pendingByEvent[String(n.event._id)] || 0 : undefined,
        // Follow requests are deleted once answered, so "still populated" means "still pending".
        followRequest: n.followRequest
          ? { _id: n.followRequest._id, canRespond: String(n.followRequest.recipient) === req.userId }
          : null,
        outcome: n.outcome,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/notifications/unread-count — cheap, polled by the navbar bell
async function unreadCount(req, res, next) {
  try {
    res.json({ unreadCount: await Notification.countDocuments({ user: req.userId, read: false }) });
  } catch (err) {
    next(err);
  }
}

async function markRead(req, res, next) {
  try {
    await Notification.updateOne({ _id: req.params.id, user: req.userId }, { $set: { read: true } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany({ user: req.userId, read: false }, { $set: { read: true } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listNotifications, unreadCount, markRead, markAllRead };
