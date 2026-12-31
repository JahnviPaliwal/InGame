const User = require("../models/User");
const Comment = require("../models/Comment");
const Message = require("../models/Message");
const Post = require("../models/Post");
const GameEvent = require("../models/GameEvent");
const JoinRequest = require("../models/JoinRequest");
const Notification = require("../models/Notification");
const FollowRequest = require("../models/FollowRequest");
const { areBlocked } = require("../utils/blocks");
const { sanitizeAvatar, isOwnUploadUrl } = require("../utils/avatar");
const Conversation = require("../models/Conversation");
const { endSession } = require("../middleware/auth");

const LIST_FIELDS = "name headline photoUrl";

// Strips the raw following/followers/blockedUsers id arrays out of the
// response (the UI only ever needs counts + booleans) and adds
// isFollowing/isBlocked relative to whoever is viewing the profile.
function serializeProfile(user, viewerId, viewerBlockedSet = new Set(), followRequested = false) {
  const obj = user.toObject();
  const followerCount = obj.followers.length;
  const followingCount = obj.following.length;
  const isFollowing = viewerId ? obj.followers.some((id) => id.toString() === viewerId) : false;
  const isBlocked = viewerBlockedSet.has(obj._id.toString());

  delete obj.followers;
  delete obj.following;
  delete obj.blockedUsers;

  // following | requested (waiting for them to accept) | none
  const followStatus = isFollowing ? "following" : followRequested ? "requested" : "none";

  // The sticker sheet is only for its owner's own picker.
  if (String(obj._id) !== String(viewerId)) delete obj.stickerSheet;

  return { ...obj, followerCount, followingCount, isFollowing, followStatus, isBlocked };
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
    const [user, viewer, pendingRequest] = await Promise.all([
      User.findById(req.params.id),
      User.findById(req.userId, "blockedUsers"),
      FollowRequest.exists({ requester: req.userId, recipient: req.params.id }),
    ]);
    if (!user) return res.status(404).json({ message: "Profile not found" });

    const viewerBlockedSet = new Set((viewer?.blockedUsers || []).map((id) => id.toString()));
    res.json(serializeProfile(user, req.userId, viewerBlockedSet, Boolean(pendingRequest)));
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
      me.following = me.following.filter((id) => id.toString() !== targetId);
      me.followers = me.followers.filter((id) => id.toString() !== targetId);
      await User.updateOne({ _id: targetId }, { $pull: { following: req.userId, followers: req.userId } });
      // A block ends any follow requests in flight in either direction
      // (follows were already removed above).
      const pending = await FollowRequest.find({
        $or: [
          { requester: req.userId, recipient: targetId },
          { requester: targetId, recipient: req.userId },
        ],
      });
      if (pending.length > 0) {
        await Promise.all([
          FollowRequest.deleteMany({ _id: { $in: pending.map((r) => r._id) } }),
          Notification.deleteMany({ followRequest: { $in: pending.map((r) => r._id) } }),
        ]);
      }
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

// GET /api/bonds — people I follow who also follow me back
async function getBonds(req, res, next) {
  try {
    const me = await User.findById(req.userId, "following followers");
    const followers = new Set((me?.followers || []).map(String));
    const ids = (me?.following || []).filter((id) => followers.has(String(id)));
    res.json({ data: await User.find({ _id: { $in: ids } }, LIST_FIELDS) });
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
// session is ended.
async function deleteAccount(req, res, next) {
  try {
    const userId = req.userId;

    await Promise.all([
      // Their posts (with all comments on them), their comments, likes and mentions.
      Post.find({ author: userId }, "_id")
        .then((posts) => Comment.deleteMany({ $or: [{ author: userId }, { post: { $in: posts.map((p) => p._id) } }] }))
        .then(() => Post.deleteMany({ author: userId })),
      Post.updateMany({}, { $pull: { likes: userId } }),
      Comment.updateMany({}, { $pull: { likes: userId, mentions: userId } }),
      // Events they host (with everyone's requests to them), their own
      // requests, friendships and notifications.
      GameEvent.find({ host: userId }, "_id")
        .then((events) => JoinRequest.deleteMany({ event: { $in: events.map((e) => e._id) } }))
        .then(() => GameEvent.deleteMany({ host: userId })),
      JoinRequest.deleteMany({ user: userId }),
      FollowRequest.deleteMany({ $or: [{ requester: userId }, { recipient: userId }] }),
      Notification.deleteMany({ $or: [{ user: userId }, { actor: userId }] }),
      Conversation.find({ isGroup: { $ne: true }, participants: userId }, "_id").then((chats) => {
        const ids = chats.map((c) => c._id);
        return Promise.all([Message.deleteMany({ conversation: { $in: ids } }), Conversation.deleteMany({ _id: { $in: ids } })]);
      }),
      Conversation.updateMany({ isGroup: true }, { $pull: { participants: userId } }),
      User.updateMany({}, { $pull: { following: userId, followers: userId, blockedUsers: userId } }),
    ]);

    await User.findByIdAndDelete(userId);
    endSession(res);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
// POST /api/profile/:id/follow — one button, three outcomes:
//   already following      → unfollow right away (ending a follow needs no consent)
//   request pending        → cancel your request
//   neither                → send a follow request; the other person must accept
// Following is its own permission: it is separate from friendship and from
// chat requests, and approving a game request never creates one.
async function toggleFollow(req, res, next) {
  try {
    const targetId = req.params.id;
    if (targetId === req.userId) {
      return res.status(400).json({ message: "You can't follow yourself" });
    }

    const [me, target] = await Promise.all([User.findById(req.userId), User.findById(targetId)]);
    if (!target) return res.status(404).json({ message: "User not found" });
    if (!me) return res.status(404).json({ message: "Profile not found" });

    const respond = (followStatus) =>
      res.json({ isFollowing: followStatus === "following", followStatus, followerCount: target.followers.length });

    // 1. Already following → unfollow.
    if (me.following.some((id) => id.toString() === targetId)) {
      me.following = me.following.filter((id) => id.toString() !== targetId);
      target.followers = target.followers.filter((id) => id.toString() !== req.userId);
      await Promise.all([me.save(), target.save()]);
      return respond("none");
    }

    // 2. Request already sent → cancel it.
    const existing = await FollowRequest.findOne({ requester: req.userId, recipient: targetId });
    if (existing) {
      await Promise.all([existing.deleteOne(), Notification.deleteMany({ followRequest: existing._id })]);
      return respond("none");
    }

    // 3. Ask to follow.
    if (await areBlocked(req.userId, targetId)) {
      return res.status(403).json({ message: "You can't send this user a follow request" });
    }
    let request;
    try {
      request = await FollowRequest.create({ requester: req.userId, recipient: targetId });
    } catch (err) {
      if (err.code === 11000) return respond("requested");
      throw err;
    }
    await Notification.create({ user: targetId, type: "follow_request", actor: req.userId, followRequest: request._id });
    return respond("requested");
  } catch (err) {
    next(err);
  }
}

async function updateOwnProfile(req, res, next) {
  try {
    const allowedFields = ["name", "headline", "location", "about", "photoUrl", "bannerUrl", "phone"];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    // Avatar studio: a validated config and the sticker sheet it produced.
    if (req.body.avatar !== undefined) {
      const avatar = sanitizeAvatar(req.body.avatar);
      if (!avatar) return res.status(400).json({ message: "Invalid avatar" });
      updates.avatar = avatar;
    }
    if (req.body.stickerSheet !== undefined) {
      if (!isOwnUploadUrl(req.body.stickerSheet)) return res.status(400).json({ message: "Invalid sticker sheet" });
      updates.stickerSheet = req.body.stickerSheet;
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
    res.json(serializeProfile(user, req.userId));
  } catch (err) {
    next(err);
  }
}

const SECTION_FIELDS = {
  games: ["game", "level", "screenshot", "description"],
  certifications: ["name", "organization", "issueDate", "expiryDate", "credentialId", "credentialUrl"],
  languages: ["name", "proficiency"],
};

function pickFields(section, body) {
  const out = {};
  for (const key of SECTION_FIELDS[section]) {
    const value = body[key];
    if (typeof value === "string") out[key] = value.trim().slice(0, 500);
  }
  // Links are rendered on the page, so only allow web addresses and our uploads.
  if (out.credentialUrl && !/^https?:\/\//i.test(out.credentialUrl)) delete out.credentialUrl;
  if (out.screenshot && !isOwnUploadUrl(out.screenshot)) delete out.screenshot;
  return out;
}

// ---- Generic helpers for embedded array sections (games, certifications, languages) ----

function addSubdocument(section) {
  return async function (req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "Profile not found" });

      user[section].push(pickFields(section, req.body));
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

      item.set(pickFields(section, req.body));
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

module.exports = {
  getOwnProfile,
  getProfileById,
  updateOwnProfile,
  toggleFollow,
  toggleBlock,
  getFollowers,
  getFollowing,
  getBonds,
  getBlockedUsers,
  deleteAccount,
  addGame: addSubdocument("games"),
  updateGame: updateSubdocument("games"),
  deleteGame: deleteSubdocument("games"),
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
