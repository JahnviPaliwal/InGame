const mongoose = require("mongoose");
const User = require("../models/User");

const CARD_FIELDS = "name headline location photoUrl skills followers";

// Loads the viewer's `following`/`blockedUsers` once, so each result in a
// list can cheaply check membership instead of a query per person.
async function getViewerContext(viewerId) {
  const viewer = await User.findById(viewerId, "following blockedUsers");
  return {
    followingSet: new Set((viewer?.following || []).map((id) => id.toString())),
    blockedSet: new Set((viewer?.blockedUsers || []).map((id) => id.toString())),
  };
}

function withFollowInfo(person, followingSet, blockedSet) {
  const obj = person.toObject ? person.toObject() : person;
  const followerCount = (obj.followers || []).length;
  const isFollowing = followingSet.has(obj._id.toString());
  const isBlocked = blockedSet.has(obj._id.toString());
  delete obj.followers;
  return { ...obj, followerCount, isFollowing, isBlocked };
}

// GET /api/people?q=&page=&pageSize= — search/browse users. Excludes the
// mock logged-in user and anyone blocked in either direction — blocking
// someone hides them from your search the same way it stops messaging.
async function searchPeople(req, res, next) {
  try {
    const { q } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 12);

    const { followingSet, blockedSet } = await getViewerContext(req.userId);

    // People I've blocked still show up here (marked isBlocked) so there's
    // a way to find and unblock them again. Only exclude people who have
    // blocked *me* — there's nothing useful to show for them.
    const blockedByOthers = await User.find({ blockedUsers: req.userId }, "_id");
    const excludedIds = [req.userId, ...blockedByOthers.map((u) => u._id.toString())];

    const filter = { _id: { $nin: excludedIds } };
    if (q) {
      const regex = new RegExp(q, "i");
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
      data: people.map((p) => withFollowInfo(p, followingSet, blockedSet)),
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
    const { followingSet, blockedSet } = await getViewerContext(req.userId);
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

    res.json(people.map((p) => withFollowInfo(p, followingSet, blockedSet)));
  } catch (err) {
    next(err);
  }
}

module.exports = { searchPeople, suggestedPeople };
