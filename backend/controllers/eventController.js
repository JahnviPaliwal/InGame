const GameEvent = require("../models/GameEvent");
const JoinRequest = require("../models/JoinRequest");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { areBlocked } = require("../utils/blocks");

const { LEVELS } = GameEvent;

const USER_CARD = "name headline photoUrl";
const SCHEDULED_DURATION_MS = 3 * 60 * 60 * 1000; // a scheduled event counts as over 3h after it starts
const MIN_TIMER_MINUTES = 5;
const MAX_TIMER_MINUTES = 240;
const MAX_ACTIVE_HOSTED = 5;

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function displayTitle(ev) {
  return ev.title || `${ev.game} ${ev.kind === "live" ? "quick game" : "event"}`;
}

// live        — quick game, open until its timer runs out
// upcoming    — scheduled, hasn't started yet (still joinable)
// in_progress — scheduled and already started (no new requests)
// ended       — over
function phaseOf(ev, now = Date.now()) {
  if (now >= new Date(ev.endsAt).getTime()) return "ended";
  if (ev.kind === "live") return "live";
  return now < new Date(ev.startsAt).getTime() ? "upcoming" : "in_progress";
}

// Per-event request counts, plus the viewer's own request on each.
async function loadStats(eventIds, userId) {
  if (eventIds.length === 0) return { counts: {}, mine: {} };
  const [grouped, mineDocs] = await Promise.all([
    JoinRequest.aggregate([
      { $match: { event: { $in: eventIds } } },
      { $group: { _id: { event: "$event", status: "$status" }, n: { $sum: 1 } } },
    ]),
    JoinRequest.find({ event: { $in: eventIds }, user: userId }, "event status message"),
  ]);
  const counts = {};
  for (const g of grouped) {
    const key = String(g._id.event);
    counts[key] = counts[key] || { pending: 0, approved: 0, declined: 0 };
    counts[key][g._id.status] = g.n;
  }
  const mine = {};
  for (const r of mineDocs) mine[String(r.event)] = r;
  return { counts, mine };
}

function serializeEvent(ev, stats, userId) {
  const obj = ev.toObject ? ev.toObject() : ev;
  const id = String(obj._id);
  const c = stats.counts[id] || { pending: 0, approved: 0, declined: 0 };
  const my = stats.mine[id];

  const hostId = String(obj.host?._id || obj.host);
  const isHost = hostId === userId;
  const phase = phaseOf(obj);
  const spotsLeft = Math.max(0, obj.playersNeeded - c.approved);

  const out = {
    ...obj,
    phase,
    approvedCount: c.approved,
    spotsLeft,
    isFull: spotsLeft === 0,
    isHost,
    myRequest: my ? { _id: my._id, status: my.status, message: my.message } : null,
    canApply: !isHost && (phase === "live" || phase === "upcoming") && spotsLeft > 0 && !my,
  };
  if (isHost) out.pendingCount = c.pending;
  // The lobby code / invite link is only for the host and players they approved.
  if (!isHost && my?.status !== "approved") delete out.roomInfo;
  return out;
}

async function serializeMany(events, userId) {
  const stats = await loadStats(events.map((e) => e._id), userId);
  return events.map((e) => serializeEvent(e, stats, userId));
}

// GET /api/events?kind=live|scheduled&q=&level=&language=&scope=all|hosted|joined&page=&pageSize=
async function listEvents(req, res, next) {
  try {
    const { kind, q, level, language, scope = "all" } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const pageSize = Math.min(50, parseInt(req.query.pageSize) || 10);

    const filter = {};
    if (scope === "hosted") {
      filter.host = req.userId;
    } else if (scope === "joined") {
      const mine = await JoinRequest.find({ user: req.userId }, "event");
      filter._id = { $in: mine.map((r) => r.event) };
    } else {
      // Public browse: only events that are still on, and nothing from
      // hosts who blocked the viewer (or whom the viewer blocked).
      filter.endsAt = { $gt: new Date() };
      const [viewer, blockedByOthers] = await Promise.all([
        User.findById(req.userId, "blockedUsers"),
        User.find({ blockedUsers: req.userId }, "_id"),
      ]);
      filter.host = { $nin: [...(viewer?.blockedUsers || []), ...blockedByOthers.map((u) => u._id)] };
    }

    if (kind === "live" || kind === "scheduled") filter.kind = kind;
    // Looking for level X also matches events that accept any level.
    if (level && LEVELS.includes(level)) filter.level = { $in: [level, "Any level"] };
    if (language) filter.languages = new RegExp(`^${escapeRegex(String(language).slice(0, 30))}$`, "i");
    if (q) {
      const rx = new RegExp(escapeRegex(String(q).slice(0, 60)), "i");
      filter.$or = [{ game: rx }, { title: rx }];
    }

    const sort = kind === "scheduled" && scope === "all" ? { startsAt: 1 } : { createdAt: -1 };

    const [events, total] = await Promise.all([
      GameEvent.find(filter)
        .sort(sort)
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate("host", USER_CARD),
      GameEvent.countDocuments(filter),
    ]);

    res.json({
      data: await serializeMany(events, req.userId),
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    next(err);
  }
}

async function getEvent(req, res, next) {
  try {
    const ev = await GameEvent.findById(req.params.id).populate("host", USER_CARD);
    if (!ev) return res.status(404).json({ message: "Event not found" });
    if (String(ev.host._id) !== req.userId && (await areBlocked(req.userId, ev.host._id))) {
      return res.status(404).json({ message: "Event not found" });
    }
    const [serialized] = await serializeMany([ev], req.userId);
    res.json(serialized);
  } catch (err) {
    next(err);
  }
}

function cleanLanguages(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const out = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const lang = item.trim().slice(0, 30);
    if (lang && !seen.has(lang.toLowerCase())) {
      seen.add(lang.toLowerCase());
      out.push(lang);
    }
  }
  return out.slice(0, 8);
}

async function createEvent(req, res, next) {
  try {
    const b = req.body;
    const kind = b.kind;
    if (kind !== "live" && kind !== "scheduled") {
      return res.status(400).json({ message: 'kind must be "live" or "scheduled"' });
    }

    const game = typeof b.game === "string" ? b.game.trim() : "";
    if (!game) return res.status(400).json({ message: "Pick the game this is for" });
    if (game.length > 60) return res.status(400).json({ message: "Game name is too long" });

    const playersNeeded = Number(b.playersNeeded);
    if (!Number.isInteger(playersNeeded) || playersNeeded < 1 || playersNeeded > 99) {
      return res.status(400).json({ message: "Players needed must be a whole number from 1 to 99" });
    }

    const languages = cleanLanguages(b.languages);
    if (languages.length === 0) return res.status(400).json({ message: "Pick at least one language" });

    const level = b.level || "Any level";
    if (!LEVELS.includes(level)) return res.status(400).json({ message: "Unknown level" });

    const activeHosted = await GameEvent.countDocuments({ host: req.userId, endsAt: { $gt: new Date() } });
    if (activeHosted >= MAX_ACTIVE_HOSTED) {
      return res.status(409).json({
        message: `You already have ${MAX_ACTIVE_HOSTED} active events — cancel or wait for one to finish first`,
      });
    }

    const now = new Date();
    let startsAt;
    let endsAt;
    let timerMinutes;

    if (kind === "live") {
      timerMinutes = Number(b.timerMinutes);
      if (!Number.isInteger(timerMinutes) || timerMinutes < MIN_TIMER_MINUTES || timerMinutes > MAX_TIMER_MINUTES) {
        return res
          .status(400)
          .json({ message: `Timer must be between ${MIN_TIMER_MINUTES} and ${MAX_TIMER_MINUTES} minutes` });
      }
      startsAt = now;
      endsAt = new Date(now.getTime() + timerMinutes * 60 * 1000);
    } else {
      startsAt = new Date(b.startsAt);
      if (Number.isNaN(startsAt.getTime())) return res.status(400).json({ message: "Pick a valid date and time" });
      if (startsAt.getTime() < now.getTime() + 60 * 1000) {
        return res.status(400).json({ message: "The event has to start in the future" });
      }
      if (startsAt.getTime() > now.getTime() + 365 * 24 * 60 * 60 * 1000) {
        return res.status(400).json({ message: "Events can be scheduled up to a year ahead" });
      }
      endsAt = new Date(startsAt.getTime() + SCHEDULED_DURATION_MS);
    }

    let ev = await GameEvent.create({
      host: req.userId,
      kind,
      game,
      title: typeof b.title === "string" && b.title.trim() ? b.title.trim().slice(0, 80) : undefined,
      level,
      playersNeeded,
      languages,
      description: typeof b.description === "string" ? b.description.trim().slice(0, 1000) : undefined,
      roomInfo: typeof b.roomInfo === "string" ? b.roomInfo.trim().slice(0, 300) : undefined,
      startsAt,
      timerMinutes,
      endsAt,
    });
    ev = await ev.populate("host", USER_CARD);

    res.status(201).json(serializeEvent(ev, { counts: {}, mine: {} }, req.userId));
  } catch (err) {
    next(err);
  }
}

// POST /api/events/:id/invite { userId } — host invites one of their bonds
async function inviteToEvent(req, res, next) {
  try {
    const ev = await GameEvent.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: "Event not found" });
    if (String(ev.host) !== req.userId) return res.status(403).json({ message: "Only the host can invite" });
    if (!["live", "upcoming"].includes(phaseOf(ev))) return res.status(400).json({ message: "This event can't be joined any more" });

    const { userId } = req.body;
    const bonded = await User.exists({ _id: req.userId, following: userId, followers: userId });
    if (!bonded || (await areBlocked(req.userId, userId))) {
      return res.status(403).json({ message: "You can only invite your bonds" });
    }
    await Notification.findOneAndUpdate(
      { user: userId, type: "event_invite", event: ev._id },
      { $set: { read: false, actor: req.userId, eventTitle: displayTitle(ev) } },
      { upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ invited: true });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/events/:id — host cancels; everyone with a request is told.
async function deleteEvent(req, res, next) {
  try {
    const ev = await GameEvent.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: "Event not found" });
    if (String(ev.host) !== req.userId) return res.status(403).json({ message: "Only the host can cancel this event" });

    if (new Date(ev.endsAt) > new Date()) {
      const requests = await JoinRequest.find({ event: ev._id, status: { $in: ["pending", "approved"] } }, "user");
      if (requests.length > 0) {
        await Notification.insertMany(
          requests.map((r) => ({
            user: r.user,
            type: "event_cancelled",
            actor: req.userId,
            eventTitle: displayTitle(ev),
          }))
        );
      }
    }

    await Promise.all([
      JoinRequest.deleteMany({ event: ev._id }),
      Notification.deleteMany({
        event: ev._id,
        type: { $in: ["event_invite", "join_request", "request_approved", "request_declined", "player_left"] },
      }),
      ev.deleteOne(),
    ]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/events/:id/requests { message? } — "Apply"
async function applyToEvent(req, res, next) {
  try {
    const ev = await GameEvent.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: "Event not found" });
    if (String(ev.host) === req.userId) return res.status(400).json({ message: "You can't join your own event" });
    if (await areBlocked(req.userId, ev.host)) return res.status(403).json({ message: "You can't join this event" });

    const phase = phaseOf(ev);
    if (phase === "ended") return res.status(400).json({ message: "This event is over" });
    if (phase === "in_progress") return res.status(400).json({ message: "This event has already started" });

    const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (message.length > 500) return res.status(400).json({ message: "Keep your message under 500 characters" });

    const approved = await JoinRequest.countDocuments({ event: ev._id, status: "approved" });
    if (approved >= ev.playersNeeded) return res.status(409).json({ message: "This game is already full" });

    let request;
    try {
      // Invited by the host: joining needs no further approval.
      const invited = await Notification.exists({ user: req.userId, type: "event_invite", event: ev._id });
      request = await JoinRequest.create({
        event: ev._id,
        user: req.userId,
        message: message || undefined,
        ...(invited ? { status: "approved", decidedAt: new Date() } : {}),
      });
    } catch (err) {
      if (err.code === 11000) return res.status(409).json({ message: "You already sent a request for this event" });
      throw err;
    }

    // One notification per event for the host; the number of people waiting
    // is counted live when it's read, so it never goes stale.
    await Notification.findOneAndUpdate(
      { user: ev.host, type: "join_request", event: ev._id },
      { $set: { read: false, actor: req.userId, eventTitle: displayTitle(ev) } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ _id: request._id, status: request.status, message: request.message });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/events/:id/requests/mine — withdraw a pending request, or leave after being approved
async function withdrawRequest(req, res, next) {
  try {
    const request = await JoinRequest.findOne({ event: req.params.id, user: req.userId });
    if (!request) return res.status(404).json({ message: "You don't have a request for this event" });
    if (request.status === "declined") {
      return res.status(400).json({ message: "This request was already declined" });
    }

    const wasApproved = request.status === "approved";
    await request.deleteOne();

    const ev = await GameEvent.findById(req.params.id);
    if (ev && wasApproved) {
      await Notification.findOneAndUpdate(
        { user: ev.host, type: "player_left", event: ev._id, actor: req.userId },
        { $set: { read: false, eventTitle: displayTitle(ev) } },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// GET /api/events/:id/requests — host only
async function listRequests(req, res, next) {
  try {
    const ev = await GameEvent.findById(req.params.id);
    if (!ev) return res.status(404).json({ message: "Event not found" });
    if (String(ev.host) !== req.userId) return res.status(403).json({ message: "Only the host can see requests" });

    const requests = await JoinRequest.find({ event: ev._id })
      .sort({ createdAt: 1 })
      .populate("user", `${USER_CARD} languages.name games.game games.level`);

    const live = requests.filter((r) => r.user);

    const order = { pending: 0, approved: 1, declined: 2 };
    const data = live
      .map((r) => {
        return {
          _id: r._id,
          status: r.status,
          message: r.message,
          createdAt: r.createdAt,
          decidedAt: r.decidedAt,
          user: r.user,
        };
      })
      .sort((a, b) => order[a.status] - order[b.status] || new Date(a.createdAt) - new Date(b.createdAt));

    const counts = { pending: 0, approved: 0, declined: 0 };
    for (const r of data) counts[r.status] += 1;

    res.json({
      data,
      counts,
      playersNeeded: ev.playersNeeded,
      spotsLeft: Math.max(0, ev.playersNeeded - counts.approved),
    });
  } catch (err) {
    next(err);
  }
}

function decide(decision) {
  return async function decideRequest(req, res, next) {
    try {
      const ev = await GameEvent.findById(req.params.id);
      if (!ev) return res.status(404).json({ message: "Event not found" });
      if (String(ev.host) !== req.userId) return res.status(403).json({ message: "Only the host can decide requests" });

      const request = await JoinRequest.findOne({ _id: req.params.requestId, event: ev._id });
      if (!request) return res.status(404).json({ message: "Request not found" });
      if (request.status !== "pending") return res.status(409).json({ message: `This request was already ${request.status}` });

      if (decision === "approved") {
        if (phaseOf(ev) === "ended") return res.status(400).json({ message: "This event is over" });
        const approved = await JoinRequest.countDocuments({ event: ev._id, status: "approved" });
        if (approved >= ev.playersNeeded) {
          return res.status(409).json({ message: "All spots are taken — raise the player count or decline someone" });
        }
      }

      // Guarded update so a double click can't decide the same request twice.
      const updated = await JoinRequest.findOneAndUpdate(
        { _id: request._id, status: "pending" },
        { $set: { status: decision, decidedAt: new Date() } },
        { new: true }
      );
      if (!updated) return res.status(409).json({ message: "This request was already decided" });

      // Approving a game request tells the player ONLY that. No chat, follow
      // is created here — each needs its own consent.
      await Notification.create({
        user: request.user,
        type: decision === "approved" ? "request_approved" : "request_declined",
        actor: req.userId,
        event: ev._id,
        eventTitle: displayTitle(ev),
      });

      res.json({ _id: updated._id, status: updated.status });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  deleteEvent,
  applyToEvent,
  inviteToEvent,
  withdrawRequest,
  listRequests,
  approveRequest: decide("approved"),
  declineRequest: decide("declined"),
  _internals: { phaseOf, serializeEvent }, // exposed for tests
};
