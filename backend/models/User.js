const mongoose = require("mongoose");
const { Schema } = mongoose;

// Profile sections are embedded sub-documents rather than separate
// collections — a user's games/skills only ever get read
// and written together with their profile, so there's no need for
// separate lookups/joins. Each sub-document still gets its own _id,
// so the frontend can target one entry for edit/delete.

const gameSchema = new Schema({
  game: { type: String, required: true }, // e.g. "Valorant"
  level: { type: String, required: true }, // Beginner, Intermediate, Advanced, Semi-Pro, Professional
  screenshot: String, // URL of an in-game screenshot (uploaded via /api/uploads/image)
  description: String, // notes, achievements, rank, favorite role, etc.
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
    photoUrl: String, // when an avatar is saved this points at its rendered PNG
    // Avatar studio: the config (a small JSON of option ids + colors; see
    // utils/avatar.js) so it can be edited again, and the sprite sheet of
    // sticker poses rendered from it (4 x 4 cells, sent in chats/comments).
    avatar: Schema.Types.Mixed,
    stickerSheet: String,
    bannerUrl: String,
    email: { type: String, lowercase: true, trim: true, index: { unique: true, sparse: true } },
    passwordHash: { type: String, select: false },
    phone: String,

    games: [gameSchema],
    skills: [String], // gaming skills, e.g. "Aim Precision", "Shot-Calling"
    certifications: [certificationSchema],
    languages: [languageSchema],

    // One-way follow, not a mutual "connection" — but it needs the other
    // person's approval: asking creates a FollowRequest, and an id only lands
    // in these arrays once they accept. Kept as two arrays (rather than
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
