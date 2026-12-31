const User = require("../models/User");
const FollowRequest = require("../models/FollowRequest");
const Notification = require("../models/Notification");

const USER_CARD = "name headline photoUrl";

// GET /api/follow/requests — people waiting for me to let them follow me
async function listIncoming(req, res, next) {
  try {
    const requests = await FollowRequest.find({ recipient: req.userId })
      .sort({ createdAt: -1 })
      .populate("requester", USER_CARD);
    res.json({ data: requests.filter((r) => r.requester).map((r) => ({ _id: r._id, createdAt: r.createdAt, user: r.requester })) });
  } catch (err) {
    next(err);
  }
}

// POST /api/follow/requests/:id/accept — recipient only
async function acceptRequest(req, res, next) {
  try {
    const request = await FollowRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Follow request not found" });
    if (String(request.recipient) !== req.userId) {
      return res.status(403).json({ message: "Only the person being followed can accept this" });
    }

    // $addToSet keeps both sides in sync and makes a double accept harmless.
    await Promise.all([
      User.updateOne({ _id: request.requester }, { $addToSet: { following: request.recipient } }),
      User.updateOne({ _id: request.recipient }, { $addToSet: { followers: request.requester } }),
    ]);
    await request.deleteOne();

    await Promise.all([
      Notification.updateMany(
        { followRequest: request._id, type: "follow_request" },
        { $set: { read: true, outcome: "accepted" } }
      ),
      Notification.create({ user: request.requester, type: "follow_accepted", actor: req.userId }),
    ]);

    res.json({ accepted: true });
  } catch (err) {
    next(err);
  }
}

// POST /api/follow/requests/:id/decline — recipient only. The requester isn't notified.
async function declineRequest(req, res, next) {
  try {
    const request = await FollowRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Follow request not found" });
    if (String(request.recipient) !== req.userId) {
      return res.status(403).json({ message: "Only the person being followed can decline this" });
    }
    await Promise.all([request.deleteOne(), Notification.deleteMany({ followRequest: request._id })]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// DELETE /api/follow/followers/:userId — remove someone who follows me.
// Ending a follow never needs the other person's consent (same as unfollowing).
async function removeFollower(req, res, next) {
  try {
    const followerId = req.params.userId;
    await Promise.all([
      User.updateOne({ _id: req.userId }, { $pull: { followers: followerId } }),
      User.updateOne({ _id: followerId }, { $pull: { following: req.userId } }),
    ]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listIncoming, acceptRequest, declineRequest, removeFollower };
