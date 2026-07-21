const User = require("../models/User");
const Post = require("../models/Post");
const Application = require("../models/Application");
const MessageRequest = require("../models/MessageRequest");
const Conversation = require("../models/Conversation");
const { resetMockUserCache } = require("../middleware/mockAuth");

const LIST_FIELDS = "name headline photoUrl";

// Strips the raw following/followers/blockedUsers id arrays out of the
// response (the UI only ever needs counts + booleans) and adds
// isFollowing/isBlocked relative to whoever is viewing the profile.
function serializeProfile(user, viewerId, viewerBlockedSet = new Set()) {
  const obj = user.toObject();
  const followerCount = obj.followers.length;
  const followingCount = obj.following.length;
  const isFollowing = viewerId ? obj.followers.some((id) => id.toString() === viewerId) : false;
  const isBlocked = viewerBlockedSet.has(obj._id.toString());

  delete obj.followers;
  delete obj.following;
  delete obj.blockedUsers;

  return { ...obj, followerCount, followingCount, isFollowing, isBlocked };
}

async function getOwnProfile(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "Profile not found" });
    res.json(serializeProfile(user, req.userId));
  } catch (err) {
    next(err);
  }
}

async function getProfileById(req, res, next) {
  try {
    const [user, viewer] = await Promise.all([
      User.findById(req.params.id),
      User.findById(req.userId, "blockedUsers"),
    ]);
    if (!user) return res.status(404).json({ message: "Profile not found" });

    const viewerBlockedSet = new Set((viewer?.blockedUsers || []).map((id) => id.toString()));
    res.json(serializeProfile(user, req.userId, viewerBlockedSet));
  } catch (err) {
    next(err);
  }
}

// POST /api/profile/:id/block — toggles blocking that user. Blocking is
// one-directional and doesn't need their acknowledgement; it just stops
// them from messaging or restarting a chat with you.
async function toggleBlock(req, res, next) {
  try {
    const targetId = req.params.id;
    if (targetId === req.userId) {
      return res.status(400).json({ message: "You can't block yourself" });
    }

    const me = await User.findById(req.userId);
    if (!me) return res.status(404).json({ message: "Profile not found" });

    const alreadyBlocked = me.blockedUsers.some((id) => id.toString() === targetId);
    if (alreadyBlocked) {
      me.blockedUsers = me.blockedUsers.filter((id) => id.toString() !== targetId);
    } else {
      me.blockedUsers.push(targetId);
    }
    await me.save();

    res.json({ isBlocked: !alreadyBlocked });
  } catch (err) {
    next(err);
  }
}

// GET /api/profile/:id/followers?page=&pageSize=
async function getFollowers(req, res, next) {
  try {
    const user = await User.findById(req.params.id, "followers");
    if (!user) return res.status(404).json({ message: "Profile not found" });

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 20);
    const ids = user.followers.slice((page - 1) * pageSize, page * pageSize);

    const people = await User.find({ _id: { $in: ids } }, LIST_FIELDS);
    // Preserve the original (most-recent-first) ordering instead of Mongo's arbitrary $in order.
    const byId = new Map(people.map((p) => [p._id.toString(), p]));
    const ordered = ids.map((id) => byId.get(id.toString())).filter(Boolean);

    res.json({
      data: ordered,
      pagination: {
        page,
        pageSize,
        total: user.followers.length,
        totalPages: Math.ceil(user.followers.length / pageSize),
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/profile/:id/following?page=&pageSize=
async function getFollowing(req, res, next) {
  try {
    const user = await User.findById(req.params.id, "following");
    if (!user) return res.status(404).json({ message: "Profile not found" });

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 20);
    const ids = user.following.slice((page - 1) * pageSize, page * pageSize);

    const people = await User.find({ _id: { $in: ids } }, LIST_FIELDS);
    const byId = new Map(people.map((p) => [p._id.toString(), p]));
    const ordered = ids.map((id) => byId.get(id.toString())).filter(Boolean);

    res.json({
      data: ordered,
      pagination: {
        page,
        pageSize,
        total: user.following.length,
        totalPages: Math.ceil(user.following.length / pageSize),
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/profile/blocked — the mock user's own blocked accounts list
async function getBlockedUsers(req, res, next) {
  try {
    const me = await User.findById(req.userId, "blockedUsers");
    if (!me) return res.status(404).json({ message: "Profile not found" });

    const people = await User.find({ _id: { $in: me.blockedUsers } }, LIST_FIELDS);
    res.json(people);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/profile — permanently delete the mock user's own account.
// Since there's no real login, "deleting your account" here just means
// wiping this user's data everywhere and letting the next request fall
// back to a different seeded user (see mockAuth).
async function deleteAccount(req, res, next) {
  try {
    const userId = req.userId;

    await Promise.all([
      Post.deleteMany({ author: userId }),
      Post.updateMany({}, { $pull: { likes: userId, comments: { author: userId } } }),
      Application.deleteMany({ user: userId }),
      MessageRequest.deleteMany({ user: userId }),
      Conversation.deleteMany({ isGroup: { $ne: true }, participants: userId }),
      Conversation.updateMany({ isGroup: true }, { $pull: { participants: userId } }),
      User.updateMany({}, { $pull: { following: userId, followers: userId, blockedUsers: userId } }),
    ]);

    await User.findByIdAndDelete(userId);
    resetMockUserCache();

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
// POST /api/profile/:id/follow — toggles following that user (one-way,
// no approval needed — this is a follow, not a mutual connection).
async function toggleFollow(req, res, next) {
  try {
    const targetId = req.params.id;
    if (targetId === req.userId) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const [me, target] = await Promise.all([User.findById(req.userId), User.findById(targetId)]);
    if (!target) return res.status(404).json({ message: "User not found" });
    if (!me) return res.status(404).json({ message: "Profile not found" });

    const alreadyFollowing = me.following.some((id) => id.toString() === targetId);

    if (alreadyFollowing) {
      me.following = me.following.filter((id) => id.toString() !== targetId);
      target.followers = target.followers.filter((id) => id.toString() !== req.userId);
    } else {
      me.following.push(targetId);
      target.followers.push(req.userId);
    }

    await Promise.all([me.save(), target.save()]);

    res.json({ isFollowing: !alreadyFollowing, followerCount: target.followers.length });
  } catch (err) {
    next(err);
  }
}

async function updateOwnProfile(req, res, next) {
  try {
    const allowedFields = [
      "name",
      "headline",
      "location",
      "about",
      "photoUrl",
      "bannerUrls",
      "avatarFrame",
      "email",
      "phone",
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
    res.json(serializeProfile(user, req.userId));
  } catch (err) {
    next(err);
  }
}

// ---- Generic helpers for embedded array sections (experience, education, projects, certifications, languages) ----

function addSubdocument(section) {
  return async function (req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "Profile not found" });

      user[section].push(req.body);
      await user.save();

      res.status(201).json(user[section][user[section].length - 1]);
    } catch (err) {
      next(err);
    }
  };
}

function updateSubdocument(section) {
  return async function (req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "Profile not found" });

      const item = user[section].id(req.params.itemId);
      if (!item) return res.status(404).json({ message: "Not found" });

      item.set(req.body);
      await user.save();

      res.json(item);
    } catch (err) {
      next(err);
    }
  };
}

function deleteSubdocument(section) {
  return async function (req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "Profile not found" });

      user[section].pull({ _id: req.params.itemId });
      await user.save();

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}

// GET /api/profile/:id/graph — a small follow/following network graph
// centered on this profile, for the visual connections graph on the
// profile page. Nodes are the union of this person's followers and
// following (capped, so the layout stays legible); edges only connect
// the center to each node (not pairwise between outer nodes) to keep
// this a single cheap query instead of an all-pairs check.
async function getNetworkGraph(req, res, next) {
  try {
    const NODE_LIMIT = 30;

    const center = await User.findById(req.params.id, "name headline photoUrl followers following");
    if (!center) return res.status(404).json({ message: "Profile not found" });

    const followerIds = center.followers.map((id) => id.toString());
    const followingIds = center.following.map((id) => id.toString());
    const followerSet = new Set(followerIds);
    const followingSet = new Set(followingIds);

    const allIds = Array.from(new Set([...followerIds, ...followingIds])).slice(0, NODE_LIMIT);
    const people = await User.find({ _id: { $in: allIds } }, "name headline photoUrl");

    const nodes = people.map((p) => {
      const id = p._id.toString();
      const isFollower = followerSet.has(id);
      const isFollowing = followingSet.has(id);
      return {
        id,
        name: p.name,
        headline: p.headline,
        photoUrl: p.photoUrl,
        relation: isFollower && isFollowing ? "mutual" : isFollower ? "follower" : "following",
      };
    });

    const edges = nodes.map((n) => ({ source: center._id.toString(), target: n.id, relation: n.relation }));

    res.json({
      center: { id: center._id.toString(), name: center.name, headline: center.headline, photoUrl: center.photoUrl },
      nodes,
      edges,
      totalConnections: new Set([...followerIds, ...followingIds]).size,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getOwnProfile,
  getProfileById,
  updateOwnProfile,
  toggleFollow,
  toggleBlock,
  getFollowers,
  getFollowing,
  getBlockedUsers,
  getNetworkGraph,
  deleteAccount,
  addGame: addSubdocument("games"),
  updateGame: updateSubdocument("games"),
  deleteGame: deleteSubdocument("games"),
  addCompetition: addSubdocument("competitions"),
  updateCompetition: updateSubdocument("competitions"),
  deleteCompetition: deleteSubdocument("competitions"),
  addAchievement: addSubdocument("achievements"),
  updateAchievement: updateSubdocument("achievements"),
  deleteAchievement: deleteSubdocument("achievements"),
  addProject: addSubdocument("projects"),
  deleteProject: deleteSubdocument("projects"),
  addCertification: addSubdocument("certifications"),
  deleteCertification: deleteSubdocument("certifications"),
  addLanguage: addSubdocument("languages"),
  deleteLanguage: deleteSubdocument("languages"),

  // Skills are plain strings, not sub-documents, so they get their own
  // small handlers instead of the generic helpers above.
  async addSkill(req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "Profile not found" });

      const name = (req.body.name || "").trim();
      if (!name) return res.status(400).json({ message: "Skill name is required" });
      if (!user.skills.includes(name)) user.skills.push(name);
      await user.save();

      res.status(201).json(user.skills);
    } catch (err) {
      next(err);
    }
  },

  async removeSkill(req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "Profile not found" });

      user.skills = user.skills.filter((s) => s !== req.params.name);
      await user.save();

      res.json(user.skills);
    } catch (err) {
      next(err);
    }
  },
};
