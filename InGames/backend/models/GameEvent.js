const mongoose = require("mongoose");
const { Schema } = mongoose;

const LEVELS = ["Any level", "Beginner", "Intermediate", "Advanced", "Semi-Pro", "Professional"];

// Replaces the old Job listing. Two flavours share one collection:
//  - "live":      an immediate quick-game room. No fixed start time — the
//                 host sets a countdown timer instead and the room closes
//                 when it runs out (`endsAt = createdAt + timerMinutes`).
//  - "scheduled": an upcoming event with a date/time (`startsAt`).
const gameEventSchema = new Schema(
  {
    host: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    kind: { type: String, enum: ["live", "scheduled"], required: true },

    game: { type: String, required: true, trim: true, maxlength: 60 },
    title: { type: String, trim: true, maxlength: 80 },
    level: { type: String, enum: LEVELS, default: "Any level" }, // skill level the host is looking for
    playersNeeded: { type: Number, required: true, min: 1, max: 99 },
    languages: { type: [String], validate: (v) => v.length > 0 }, // languages players should speak
    description: { type: String, trim: true, maxlength: 1000 },

    // Lobby code / invite link. Only the host and approved players ever
    // receive this field (see eventController.serializeEvent).
    roomInfo: { type: String, trim: true, maxlength: 300 },

    startsAt: { type: Date, required: true }, // live: creation time
    timerMinutes: Number, // live only
    endsAt: { type: Date, required: true, index: true }, // live: timer end; scheduled: start + 3h
  },
  { timestamps: true }
);

module.exports = mongoose.model("GameEvent", gameEventSchema);
module.exports.LEVELS = LEVELS;
