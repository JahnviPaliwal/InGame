const mongoose = require("mongoose");
const { Schema } = mongoose;

// Profile sections are embedded sub-documents rather than separate
// collections — a user's games/education/skills only ever get read
// and written together with their profile, so there's no need for
// separate lookups/joins. Each sub-document still gets its own _id,
// so the frontend can target one entry for edit/delete.

const gameSchema = new Schema({
  game: { type: String, required: true }, // e.g. "Valorant"
  level: { type: String, required: true }, // Beginner, Intermediate, Advanced, Semi-Pro, Professional
  screenshot: String, // URL of an in-game screenshot (uploaded via /api/uploads/image)
  description: String, // notes, achievements, rank, favorite role, etc.
});

const competitionSchema = new Schema({
  name: { type: String, required: true }, // e.g. "Valorant Champions Tour", "Local LAN Cup"
  type: { type: String, default: "Tournament" }, // League, Tournament, Championship, Scrim, Other
  game: String,
  placement: String, // e.g. "1st Place", "Top 8", "Participant"
  date: Date,
  organizer: String,
  description: String,
});

const achievementSchema = new Schema({
  title: { type: String, required: true }, // e.g. "MVP — Regional Qualifier"
  date: Date,
  description: String,
});

const projectSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  url: String,
  startDate: Date,
  endDate: Date,
});

const certificationSchema = new Schema({
  name: { type: String, required: true },
  organization: { type: String, required: true },
  issueDate: Date,
  expiryDate: Date,
  credentialId: String,
  credentialUrl: String,
});

const languageSchema = new Schema({
  name: { type: String, required: true },
  proficiency: String, // Basic, Conversational, Professional, Full professional, Native
});

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    headline: String,
    location: String,
    about: String,
    photoUrl: String,
    bannerUrls: [String], // one or more banner images — cycles in the UI, Telegram-style
    avatarFrame: { type: String, default: "none" }, // "none" | "gold" | "gradient" | "spin" | "pulse"
    email: { type: String, unique: true, sparse: true },
    phone: String,

    games: [gameSchema],
    competitions: [competitionSchema],
    achievements: [achievementSchema],
    skills: [String], // gaming skills, e.g. "Aim Precision", "Shot-Calling"
    projects: [projectSchema],
    certifications: [certificationSchema],
    languages: [languageSchema],

    // One-way follow, not a mutual "connection" — following someone
    // doesn't require their approval. Kept as two arrays (rather than
    // deriving followers by querying everyone else's `following`) so
    // both counts are cheap to read straight off the profile document.
    following: [{ type: Schema.Types.ObjectId, ref: "User" }],
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],

    // Users this person has blocked. Blocking is also one-directional:
    // if A blocks B, B can't message or restart a chat with A, but A
    // blocking B doesn't require B's acknowledgement.
    blockedUsers: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
