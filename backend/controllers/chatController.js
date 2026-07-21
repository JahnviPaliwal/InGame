const Conversation = require("../models/Conversation");
const User = require("../models/User");

const PARTICIPANT_FIELDS = "name headline photoUrl";

// True if either user has blocked the other.
async function areBlocked(idA, idB) {
  const [a, b] = await Promise.all([
    User.findOne({ _id: idA, blockedUsers: idB }, "_id"),
    User.findOne({ _id: idB, blockedUsers: idA }, "_id"),
  ]);
  return Boolean(a || b);
}

// Resolves each message's `replyTo` (just an id) into a small quoted
// preview of the original message, looked up from the *full* message
// history so a reply still shows context even if the quoted message
// happened to be cleared from this viewer's own history.
function withReplyPreviews(messages) {
  const byId = new Map(messages.map((m) => [m._id.toString(), m]));
  return messages.map((m) => {
    if (!m.replyTo) return m;
    const original = byId.get(m.replyTo.toString());
    if (!original) return m;
    return {
      ...m,
      replyPreview: {
        _id: original._id,
        content: original.content,
        senderName: original.sender?.name || "Someone",
        hasAttachment: (original.attachments || []).length > 0,
      },
    };
  });
}

function serializeConversation(convo, userId) {
  const obj = convo.toObject();

  const messagesWithReplies = withReplyPreviews(obj.messages);

  // "Clear chat" only hides messages for the person who cleared it.
  const clearedEntry = obj.clearedFor.find((c) => c.user.toString() === userId);
  let messages = messagesWithReplies;
  if (clearedEntry) {
    messages = messages.filter((m) => new Date(m.createdAt) > new Date(clearedEntry.clearedAt));
  }

  const base = {
    ...obj,
    messages,
    lastMessage: messages[messages.length - 1] || null,
  };
  delete base.deletedFor;
  delete base.clearedFor;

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
      .populate("participants", PARTICIPANT_FIELDS)
      .populate("messages.sender", PARTICIPANT_FIELDS)
      .populate("messages.mentions", PARTICIPANT_FIELDS)
      .populate("call.participants", PARTICIPANT_FIELDS);

    res.json(conversations.map((c) => serializeConversation(c, req.userId)));
  } catch (err) {
    next(err);
  }
}

// GET /api/chats/:id — one conversation with its full message history
async function getConversation(req, res, next) {
  try {
    const convo = await Conversation.findById(req.params.id)
      .populate("participants", PARTICIPANT_FIELDS)
      .populate("messages.sender", PARTICIPANT_FIELDS)
      .populate("messages.mentions", PARTICIPANT_FIELDS)
      .populate("call.participants", PARTICIPANT_FIELDS);

    if (!convo) return res.status(404).json({ message: "Conversation not found" });
    if (!convo.participants.some((p) => p._id.toString() === req.userId)) {
      return res.status(403).json({ message: "You're not part of this conversation" });
    }

    res.json(serializeConversation(convo, req.userId));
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

    let convo = await Conversation.findOne({
      isGroup: { $ne: true },
      participants: { $all: [req.userId, userId], $size: 2 },
    });

    if (!convo) {
      convo = await Conversation.create({
        participants: [req.userId, userId],
        messages: [],
        status: "pending",
        requestedBy: req.userId,
      });
    }

    if (message && message.trim()) {
      convo.messages.push({ sender: req.userId, content: message.trim() });
      convo.deletedFor = [];
      await convo.save();
    }

    await convo.populate("participants", PARTICIPANT_FIELDS);
    await convo.populate("messages.sender", PARTICIPANT_FIELDS)
      .populate("messages.mentions", PARTICIPANT_FIELDS);

    res.status(201).json(serializeConversation(convo, req.userId));
  } catch (err) {
    next(err);
  }
}

// POST /api/chats/:id/messages { content?, attachments?, replyTo?, mentions? }
async function sendMessage(req, res, next) {
  try {
    const content = (req.body.content || "").trim();
    const attachments = Array.isArray(req.body.attachments) ? req.body.attachments : [];
    if (!content && attachments.length === 0) {
      return res.status(400).json({ message: "A message needs text or at least one attachment" });
    }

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
      const canReply = convo.status === "accepted" || convo.requestedBy?.toString() === req.userId;
      if (!canReply) {
        return res.status(403).json({ message: "Accept the message request before replying" });
      }
    }

    // Only accept a replyTo id that actually points at a message in this conversation.
    const replyTo =
      req.body.replyTo && convo.messages.some((m) => m._id.toString() === req.body.replyTo)
        ? req.body.replyTo
        : undefined;
    const mentions = Array.isArray(req.body.mentions) ? req.body.mentions : [];

    convo.messages.push({ sender: req.userId, content, attachments, replyTo, mentions });
    // Receiving a new message "un-deletes" the conversation for everyone,
    // the same way a fresh text reappears in your inbox in most chat apps.
    convo.deletedFor = [];
    await convo.save();
    await convo.populate("messages.sender", PARTICIPANT_FIELDS).populate("messages.mentions", PARTICIPANT_FIELDS);

    // Resolve the reply preview against the full message list, then
    // return just the newly created message (with its preview attached).
    const allWithPreviews = withReplyPreviews(convo.messages.map((m) => m.toObject()));
    res.status(201).json(allWithPreviews[allWithPreviews.length - 1]);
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
    await convo.populate("messages.sender", PARTICIPANT_FIELDS)
      .populate("messages.mentions", PARTICIPANT_FIELDS);

    res.json(serializeConversation(convo, req.userId));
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

    await convo.deleteOne();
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
      await convo.deleteOne();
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

    res.json(serializeConversation(convo, req.userId));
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

    const participants = Array.from(new Set([req.userId, ...memberIds]));
    const me = await User.findById(req.userId, "name");

    const convo = await Conversation.create({
      participants,
      isGroup: true,
      groupName: name.trim(),
      status: "accepted",
      messages: [{ content: `${me.name} created the group`, type: "system" }],
    });

    await convo.populate("participants", PARTICIPANT_FIELDS);
    await convo.populate("messages.sender", PARTICIPANT_FIELDS)
      .populate("messages.mentions", PARTICIPANT_FIELDS);

    res.status(201).json(serializeConversation(convo, req.userId));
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
    convo.messages.push({ content: `${me.name} left the group`, type: "system" });

    if (convo.participants.length === 0) {
      await convo.deleteOne();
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
};
