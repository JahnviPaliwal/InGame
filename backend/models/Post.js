const mongoose = require("mongoose");
const { Schema } = mongoose;

// Comments are simple (no nesting required by the spec) and only ever
// read/written alongside their post, so they're embedded rather than a
// separate collection. Likes are just a list of user ids — enough to
// show a count and check "did I like this" without a Like collection.

const commentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, default: "" },
    images: [String], // image or GIF URLs — a comment can be images-only
  },
  { timestamps: true }
);

const postSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    images: [String],
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    comments: [commentSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);
