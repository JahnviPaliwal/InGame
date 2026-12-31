const { areBonded } = require("../utils/blocks");
const { sanitizeSticker, sanitizeGif, isOwnUploadUrl } = require("../utils/avatar");
const Conversation = require("../models/Conversation");
const User = require("../models/User");
const Message = require("../models/Message");

const PARTICIPANT_FIELDS = "name headline photoUrl";

// True if either user has blocked the other.
async function areBlocked(idA, idB) {
  const [a, b] = await Promise.all([
    User.findOne({ _id: idA, blockedUsers: idB }, "_id"),
    User.findOne({ _id: idB, blockedUsers: idA }, "_id"),
  ]);
  return Boolean(a || b);
}

// Messages this user may see ("Clear chat" hides older ones, for them only).
function visibleTo(convo, userId) {
  const cleared = convo.clearedFor.find((c) => c.user.toString() === userId);
  return { conversation: convo._id, ...(cleared && { createdAt: { $gt: cleared.clearedAt } }) };
}

const loadMessages = (convo, userId) =>
  Message.find(visibleTo(convo, userId)).sort({ createdAt: 1 }).populate("sender", PARTICIPANT_FIELDS).lean();

const loadLastMessage = (convo, userId) =>
  Message.findOne(visibleTo(convo, userId)).sort({ createdAt: -1 }).populate("sender", PARTICIPANT_FIELDS).lean();

function serializeConversation(convo, userId, messages = [], lastMessage = messages[messages.length - 1] || null) {
  const obj = convo.toObject();

  const base = {
    ...obj,
    messages,
    lastMessage,
    isPinned: (obj.pinnedBy || []).some((u) => u.toString() === userId),
  };
  delete base.deletedFor;
  delete base.clearedFor;
  delete base.pinnedBy;

  if (obj.isGroup) {
    return {
      ...base,
      memberCount: obj.participants.length,
    };
  }

  const other = obj.participants.find((p) => p._id.toString() !== userId);
  const isRequest = obj.status === "pending" && obj.requestedBy?.toString() !== userId;
  const isPendingOutgoing = obj.status === "pending" && obj.requestedBy?.toString() === userId;
  const canReply = obj.status === "accepted" || obj.requestedBy?.toString() === userId;

  return { ...base, otherUser: other || null, isRequest, isPendingOutgoing, canReply };
}

// GET /api/chats — every non-deleted conversation the mock user is part of
async function listConversations(req, res, next) {
  try {
    const conversations = await Conversation.find({
      participants: req.userId,
      deletedFor: { $ne: req.userId },
    })
      .sort({ updatedAt: -1 })
      .populate("participants", PARTICIPANT_FIELDS);

    const me = await User.findById(req.userId, "blockedUsers");
    const blocked = new Set((me?.blockedUsers || []).map(String));
    const lastMessages = await Promise.all(conversations.map((c) => loadLastMessage(c, req.userId)));
    const list = conversations.map((c, i) => {
      const item = serializeConversation(c, req.userId, [], lastMessages[i]);
      if (item.otherUser) item.isBlocked = blocked.has(item.otherUser._id.toString());
      return item;
    });
    // Pinned chats first; the sort is stable, so recency order is kept within each group.
    list.sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
    res.json(list);
  } catch (err) {
    next(err);
  }
}

// GET /api/chats/:id — one conversation with its full message history
async function getConversation(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id)
      .populate("participants", PARTICIPANT_FIELDS);

    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p._id.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }

    res.json(serializeConversation(convo, req.userId, await loadMessages(convo, req.userId)));
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/start { userId, message } — get the existing 1:1 conversation
// with that user and send a message on it, or create a new (pending, if
// there's no history yet) conversation with that first message.
async function startConversation(req, res, next) {
  try {
    const { userId, message } = req.body;
    if (!userId) return res.status(400).json({ message: "userId is required" });
    if (userId === req.userId) return res.status(400).json({ message: "Can't start a chat with yourself" });

    const target = await User.findById(userId);
    if (!target) return res.status(404).json({ message: "User not found" });

    if (await areBlocked(req.userId, userId)) {
      return res.status(403).json({ message: "You can't message this user" });
    }

    if (!(await areBonded(req.userId, userId))) {
      return res.status(403).json({ message: "You can only chat with your bonds" });
    }

    let convo = await Conversation.findOne({
      isGroup: { $ne: true },
      participants: { $all: [req.userId, userId], $size: 2 },
    });

    if (!convo) {
      convo = await Conversation.create({
        participants: [req.userId, userId],
        status: "accepted",
        requestedBy: req.userId,
      });
    }

    // An old pending request between bonds needs no approval any more.
    if (convo.status === "pending") {
      convo.status = "accepted";
      await convo.save();
    }

    if (message && message.trim()) {
      await Message.create({ conversation: convo._id, sender: req.userId, content: message.trim() });
      convo.updatedAt = new Date();
      convo.deletedFor = [];
      await convo.save();
    }

    await convo.populate("participants", PARTICIPANT_FIELDS);

    res.status(201).json(serializeConversation(convo, req.userId, await loadMessages(convo, req.userId)));
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/messages { content }
async function sendMessage(req, res, next) {
  try {
    // A message is exactly one of: sticker, voice/audio, GIF, image, or text.
    const sticker = req.body.sticker ? sanitizeSticker(req.body.sticker) : null;
    if (req.body.sticker && !sticker) return res.status(400).json({ message: "Invalid sticker" });
    const audio = req.body.audio ? (isOwnUploadUrl(req.body.audio) ? req.body.audio : null) : null;
    if (req.body.audio && !audio) return res.status(400).json({ message: "Invalid audio" });
    const gif = req.body.gif ? sanitizeGif(req.body.gif) : null;
    if (req.body.gif && !gif) return res.status(400).json({ message: "Invalid GIF" });
    const image = req.body.image && isOwnUploadUrl(req.body.image) ? req.body.image : null;
    if (req.body.image && !image) return res.status(400).json({ message: "Invalid image" });
    const text = typeof req.body.content === "string" ? req.body.content.trim() : "";
    if (!sticker && !audio && !gif && !image && !text) {
      return res.status(400).json({ message: "Message content is required" });
    }
    if (text.length > 4000) return res.status(400).json({ message: "That message is too long" });

    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }

    if (!convo.isGroup) {
      const other = convo.participants.find((p) => p.toString() !== req.userId);
      if (other && (await areBlocked(req.userId, other.toString()))) {
        return res.status(403).json({ message: "You can't message this user" });
      }
      if (!other || !(await areBonded(req.userId, other.toString()))) {
        return res.status(403).json({ message: "You can only chat with your bonds" });
      }
      convo.status = "accepted";
    }

    // `content` always holds a plain-text label so chat lists and previews read well.
    const message = sticker
      ? { sender: req.userId, content: "Sent a sticker", sticker }
      : audio
      ? { sender: req.userId, content: "Sent a voice message", audio }
      : gif
      ? { sender: req.userId, content: "Sent a GIF", gif }
      : image
      ? { sender: req.userId, content: "Sent a photo", image }
      : { sender: req.userId, content: text };
    const saved = await Message.create({ ...message, conversation: convo._id });
    // Receiving a new message "un-deletes" the conversation for everyone,
    // the same way a fresh text reappears in your inbox in most chat apps.
    convo.deletedFor = [];
    convo.updatedAt = new Date(); // moves the chat to the top of the list
    await convo.save();
    await saved.populate("sender", PARTICIPANT_FIELDS);

    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/accept — accept a pending message request
async function acceptRequest(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }
    if (convo.requestedBy?.toString() === req.userId) {
      return res.status(400).json({ message: "You can't accept your own request" });
    }

    convo.status = "accepted";
    await convo.save();
    await convo.populate("participants", PARTICIPANT_FIELDS);

    res.json(serializeConversation(convo, req.userId, await loadMessages(convo, req.userId)));
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/decline — disapprove a pending message request (deletes it)
async function declineRequest(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }

    await Promise.all([convo.deleteOne(), Message.deleteMany({ conversation: convo._id })]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// DELETE /api/chats/:id — remove the conversation from just this user's list
async function deleteConversation(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }

    if (!convo.deletedFor.some((id) => id.toString() === req.userId)) {
      convo.deletedFor.push(req.userId);
    }

    // Once every participant has deleted it, there's nothing left to keep around for.
    if (convo.participants.every((p) => convo.deletedFor.some((id) => id.toString() === p.toString()))) {
      await Promise.all([convo.deleteOne(), Message.deleteMany({ conversation: convo._id })]);
      return res.status(204).send();
    }

    await convo.save();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/clear — wipe message history from just this user's view
async function clearConversation(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }

    convo.clearedFor = convo.clearedFor.filter((c) => c.user.toString() !== req.userId);
    convo.clearedFor.push({ user: req.userId, clearedAt: new Date() });
    await convo.save();

    res.json(serializeConversation(convo, req.userId, await loadMessages(convo, req.userId)));
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/pin — toggle this user's pin
async function togglePin(req, res, next) {
  try {
    const convo = await Conversation.findOne({ _id: req.params.id, participants: req.userId }, "pinnedBy");
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    const isPinned = convo.pinnedBy.some((u) => u.toString() === req.userId);
    // timestamps: false, so pinning doesn't count as new chat activity.
    await Conversation.updateOne(
      { _id: convo._id },
      isPinned ? { $pull: { pinnedBy: req.userId } } : { $addToSet: { pinnedBy: req.userId } },
      { timestamps: false }
    );
    res.json({ isPinned: !isPinned });
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/group { name, memberIds }
async function createGroup(req, res, next) {
  try {
    const { name, memberIds } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: "Group name is required" });
    if (!Array.isArray(memberIds) || memberIds.length < 2) {
      return res.status(400).json({ message: "Pick at least 2 other members" });
    }

    const bonded = await Promise.all(memberIds.map((m) => areBonded(req.userId, m)));
    if (bonded.includes(false)) return res.status(403).json({ message: "You can only add your bonds to a group" });

    const participants = Array.from(new Set([req.userId, ...memberIds]));
    const me = await User.findById(req.userId, "name");

    const convo = await Conversation.create({
      participants,
      isGroup: true,
      groupName: name.trim(),
      status: "accepted",
    });

    await Message.create({ conversation: convo._id, content: `${me.name} created the group`, type: "system" });
    await convo.populate("participants", PARTICIPANT_FIELDS);

    res.status(201).json(serializeConversation(convo, req.userId, await loadMessages(convo, req.userId)));
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/leave — leave a group
async function leaveGroup(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.isGroup) return res.status(400).json({ message: "You can only leave group chats" });
    if (!convo.participants.some((p) => p.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this group" });
    }

    const me = await User.findById(req.userId, "name");
    convo.participants = convo.participants.filter((p) => p.toString() !== req.userId);
    await Message.create({ conversation: convo._id, content: `${me.name} left the group`, type: "system" });
    convo.updatedAt = new Date();

    if (convo.participants.length === 0) {
      await Promise.all([convo.deleteOne(), Message.deleteMany({ conversation: convo._id })]);
      return res.status(204).send();
    }

    await convo.save();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listConversations,
  getConversation,
  startConversation,
  sendMessage,
  acceptRequest,
  declineRequest,
  deleteConversation,
  clearConversation,
  createGroup,
  leaveGroup,
  togglePin,
};
