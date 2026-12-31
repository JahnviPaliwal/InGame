const mongoose = require("mongoose");
const User = require("../models/User");
const FollowRequest = require("../models/FollowRequest");

const CARD_FIELDS = "name headline location photoUrl games._id games.game games.screenshot followers";

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Loads the viewer's `following`/`blockedUsers` once, so each result in a
// list can cheaply check membership instead of a query per person.
async function getViewerContext(viewerId) {
  const [viewer, pending] = await Promise.all([
    User.findById(viewerId, "following blockedUsers"),
    FollowRequest.find({ requester: viewerId }, "recipient"),
  ]);
  return {
    followingSet: new Set((viewer?.following || []).map((id) => id.toString())),
    requestedSet: new Set(pending.map((r) => r.recipient.toString())),
    blockedSet: new Set((viewer?.blockedUsers || []).map((id) => id.toString())),
  };
}

function withFollowInfo(person, followingSet, blockedSet, requestedSet = new Set()) {
  const obj = person.toObject ? person.toObject() : person;
  const followerCount = (obj.followers || []).length;
  const isFollowing = followingSet.has(obj._id.toString());
  const isBlocked = blockedSet.has(obj._id.toString());
  delete obj.followers;
  const followStatus = isFollowing ? "following" : requestedSet.has(obj._id.toString()) ? "requested" : "none";
  return { ...obj, followerCount, isFollowing, followStatus, isBlocked };
}

// GET /api/people?q=&page=&pageSize= — search/browse users. Excludes the
// mock logged-in user and anyone blocked in either direction — blocking
// someone hides them from your search the same way it stops messaging.
async function searchPeople(req, res, next) {
  try {
    const { q } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 12);

    const { followingSet, blockedSet, requestedSet } = await getViewerContext(req.userId);

    // People I've blocked still show up here (marked isBlocked) so there's
    // a way to find and unblock them again. Only exclude people who have
    // blocked *me* — there's nothing useful to show for them.
    const blockedByOthers = await User.find({ blockedUsers: req.userId }, "_id");
    const excludedIds = [req.userId, ...blockedByOthers.map((u) => u._id.toString())];

    const filter = { _id: { $nin: excludedIds } };
    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: regex }, { headline: regex }, { location: regex }, { skills: regex }];
    }

    const [people, total] = await Promise.all([
      User.find(filter, CARD_FIELDS)
        .sort({ name: 1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      User.countDocuments(filter),
    ]);

    res.json({
      data: people.map((p) => withFollowInfo(p, followingSet, blockedSet, requestedSet)),
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/people/suggested?limit= — a small random sample for sidebars
async function suggestedPeople(req, res, next) {
  try {
    const limit = Math.min(10, parseInt(req.query.limit) || 3);
    const { followingSet, blockedSet, requestedSet } = await getViewerContext(req.userId);
    const blockedByOthers = await User.find({ blockedUsers: req.userId }, "_id");
    const excludedIds = [
      new mongoose.Types.ObjectId(req.userId),
      ...[...blockedSet].map((id) => new mongoose.Types.ObjectId(id)),
      ...blockedByOthers.map((u) => u._id),
    ];

    const people = await User.aggregate([
      { $match: { _id: { $nin: excludedIds } } },
      { $sample: { size: limit } },
      { $project: { name: 1, headline: 1, photoUrl: 1, followers: 1 } },
    ]);

    res.json(people.map((p) => withFollowInfo(p, followingSet, blockedSet, requestedSet)));
  } catch (err) {
    next(err);
  }
}

// GET /api/people/mentions?q= — small, fast lookup for the @tag picker in
// comments. Unlike searchPeople it only matches names, returns a handful of
// results, and includes the viewer (tagging yourself is harmless). Anyone who
// has blocked the viewer is left out.
async function mentionSearch(req, res, next) {
  try {
    const q = String(req.query.q || "").trim().slice(0, 40);
    const blockedByOthers = await User.find({ blockedUsers: req.userId }, "_id");

    const filter = { _id: { $nin: blockedByOthers.map((u) => u._id) } };
    if (q) filter.name = new RegExp(escapeRegex(q), "i");

    const users = await User.find(filter, "name headline photoUrl").sort({ name: 1 }).limit(6);
    res.json({ data: users });
  } catch (err) {
    next(err);
  }
}

module.exports = { searchPeople, suggestedPeople, mentionSearch };
