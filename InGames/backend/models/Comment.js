const mongoose = require("mongoose");
const { Schema } = mongoose;

// One document per comment, so a busy post never hits the 16MB document limit.
const commentSchema = new Schema(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, default: "" },
    images: [String], // image or GIF URLs — a comment can be images-only
    audio: [String], // uploaded audio clip URLs — a comment can be audio-only
    // Avatar sticker (one cell of the author's sticker sheet) — a comment can be a sticker alone.
    sticker: { sheet: String, index: Number },
    // Replies are one level deep: `parent` always points at a top-level
    // comment (replying to a reply attaches to that reply's root, and the
    // UI pre-fills an @mention of the person being answered).
    parent: { type: Schema.Types.ObjectId, default: null },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    // Users tagged with @Name in `content`. The text keeps the readable
    // "@Name"; this list is what links it to a profile.
    mentions: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

commentSchema.index({ post: 1, createdAt: 1 });

module.exports = mongoose.model("Comment", commentSchema);
