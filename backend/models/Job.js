const mongoose = require("mongoose");
const { Schema } = mongoose;

// Two very different kinds of posting share this collection:
//
// "quick-call" — "I need N players for a game, right now or later
// today/tomorrow." Lightweight, time-sensitive, no formal eligibility.
//
// "event" — a proper bootcamp/tournament/championship posting: who's
// sponsoring it, what game, online or offline, who's eligible.
//
// Both require at least one language (compulsory, per spec) so players
// know what to expect for team comms, and both have an optional
// free-text description.
const jobSchema = new Schema(
  {
    postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, enum: ["quick-call", "event"], required: true },

    game: { type: String, required: true },
    gameIcon: String, // icon/screenshot URL, optional — falls back to a generic icon in the UI
    languages: { type: [String], required: true, validate: (v) => v.length > 0 },
    description: String,

    // --- quick-call only ---
    playersNeeded: Number,
    gameLink: String,
    timingType: { type: String, enum: ["immediate", "scheduled"] },
    scheduledDay: { type: String, enum: ["today", "tomorrow", "day-after"] },
    scheduledTime: String, // "HH:MM", 24-hour clock

    // --- event only ---
    eventType: { type: String, enum: ["Bootcamp", "Tournament", "Championship", "Scrim", "Other"] },
    sponsor: String,
    venueType: { type: String, enum: ["Online", "Offline"] },
    venueLocation: String,
    eligibility: String,
    eventDate: Date,

    postedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
