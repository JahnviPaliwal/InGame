const Conversation = require("../models/Conversation");
const { areBlocked, areBonded } = require("../utils/blocks");
const CallSignal = require("../models/CallSignal");

const PARTICIPANT_FIELDS = "name headline photoUrl";

async function requireParticipant(conversationId, userId) {
  const convo = await Conversation.findById(conversationId);
  if (!convo) {
    const err = new Error("Conversation not found");
    err.statusCode = 404;
    throw err;
  }
  if (!convo.participants.some((p) => p.toString() === userId)) {
    const err = new Error("You're not part of this conversation");
    err.statusCode = 403;
    throw err;
  }
  // 1:1 calls follow the same rule as messages: bonds only, no blocks.
  if (!convo.isGroup) {
    const other = convo.participants.find((p) => p.toString() !== userId);
    if (!other || (await areBlocked(userId, other)) || !(await areBonded(userId, other))) {
      const err = new Error("You can only call your bonds");
      err.statusCode = 403;
      throw err;
    }
  }
  return convo;
}

// GET /api/calls/:conversationId — current call state (who's in it)
async function getCallStatus(req, res, next) {
  try {
    const convo = await requireParticipant(req.params.conversationId, req.userId);
    await convo.populate("call.participants", PARTICIPANT_FIELDS);
    res.json(convo.call);
  } catch (err) {
    next(err);
  }
}

// POST /api/calls/:conversationId/join — join the voice call for this conversation
async function joinCall(req, res, next) {
  try {
    const convo = await requireParticipant(req.params.conversationId, req.userId);

    if (!convo.call.participants.some((p) => p.toString() === req.userId)) {
      convo.call.participants.push(req.userId);
    }
    convo.call.active = true;
    if (!convo.call.startedAt) convo.call.startedAt = new Date();
    await convo.save();

    await convo.populate("call.participants", PARTICIPANT_FIELDS);
    res.json(convo.call);
  } catch (err) {
    next(err);
  }
}

// POST /api/calls/:conversationId/leave — leave the voice call
async function leaveCall(req, res, next) {
  try {
    const convo = await requireParticipant(req.params.conversationId, req.userId);

    convo.call.participants = convo.call.participants.filter((p) => p.toString() !== req.userId);
    if (convo.call.participants.length === 0) {
      convo.call.active = false;
      convo.call.startedAt = undefined;
    }
    await convo.save();

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/calls/:conversationId/signals { to, type, payload } — relay a
// WebRTC offer/answer/ICE candidate to another participant. The server
// never looks at `payload` beyond storing/forwarding it.
async function sendSignal(req, res, next) {
  try {
    const { to, type, payload } = req.body;
    if (!to || !type || payload === undefined) {
      return res.status(400).json({ message: "to, type, and payload are required" });
    }

    const convo = await requireParticipant(req.params.conversationId, req.userId);
    if (!convo.participants.some((p) => p.toString() === to)) {
      return res.status(400).json({ message: "That person isn't in this call" });
    }

    const signal = await CallSignal.create({
      conversation: req.params.conversationId,
      from: req.userId,
      to,
      type,
      payload,
    });

    res.status(201).json({ id: signal._id });
  } catch (err) {
    next(err);
  }
}

// GET /api/calls/:conversationId/signals — fetch (and consume) signals
// addressed to the mock user for this conversation. Consuming them on
// read keeps this a simple at-most-once queue instead of needing the
// client to track "since" timestamps.
async function pollSignals(req, res, next) {
  try {
    await requireParticipant(req.params.conversationId, req.userId);

    const signals = await CallSignal.find({
      conversation: req.params.conversationId,
      to: req.userId,
    }).sort({ createdAt: 1 });

    if (signals.length > 0) {
      await CallSignal.deleteMany({ _id: { $in: signals.map((s) => s._id) } });
    }

    res.json(
      signals.map((s) => ({ id: s._id, from: s.from.toString(), type: s.type, payload: s.payload }))
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { getCallStatus, joinCall, leaveCall, sendSignal, pollSignals };
