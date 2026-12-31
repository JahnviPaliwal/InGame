const mongoose = require("mongoose");
const { Schema } = mongoose;

// One document per chat message. `type: "system"` marks "X created the group" etc.
const messageSchema = new Schema(
  {
    conversation: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User" }, // absent for system messages
    content: { type: String, required: true }, // for stickers: a plain-text label so lists/previews still read well
    type: { type: String, enum: ["text", "system"], default: "text" },
    // A sticker is one cell of the sender's avatar sticker sheet (/uploads/... PNG, 4x4 grid).
    sticker: { sheet: String, index: Number },
    // A voice message / audio clip: an own /uploads/ URL.
    audio: String,
    // A picture sent from the device: an own /uploads/ URL.
    image: String,
    // A GIF picked from the in-app GIPHY search (host allow-listed server-side).
    gif: { url: String, title: String },
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

module.exports = mongoose.model("Message", messageSchema);
