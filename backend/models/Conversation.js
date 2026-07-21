const mongoose = require("mongoose");
const { Schema } = mongoose;

// Messages stay embedded on the conversation (never read/written on
// their own), same reasoning as comments on a post. `type: "system"` is
// used for things like "X created the group" / "X left the group" so
// the UI can render them differently from real messages.
const attachmentSchema = new Schema(
  {
    url: { type: String, required: true },
    type: { type: String, enum: ["image", "video", "audio", "file"], required: true },
    name: String,
    mimeType: String,
  },
  { _id: false }
);

const messageSchema = new Schema(
  {
    sender: { type: Schema.Types.ObjectId, ref: "User" }, // absent for system messages
    content: { type: String, default: "" }, // optional if there's at least one attachment
    type: { type: String, enum: ["text", "system"], default: "text" },
    attachments: [attachmentSchema],
    // Id of another message earlier in this same conversation's `messages`
    // array — resolved into a small quoted preview when serialized.
    replyTo: Schema.Types.ObjectId,
    mentions: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const conversationSchema = new Schema(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    messages: [messageSchema],

    isGroup: { type: Boolean, default: false },
    groupName: String,
    groupPhoto: String,

    // Only meaningful for 1:1 chats. A chat starts "pending" (an
    // Instagram/LinkedIn-style message request) until the recipient
    // accepts it; the requester can keep messaging while it's pending,
    // but the recipient has to accept or decline before replying.
    // Groups skip this entirely — being added to a group is the
    // "acceptance".
    status: { type: String, enum: ["pending", "accepted"], default: "accepted" },
    requestedBy: { type: Schema.Types.ObjectId, ref: "User" },

    // Per-user "delete chat" — hides the conversation from that user's
    // list without touching it for anyone else.
    deletedFor: [{ type: Schema.Types.ObjectId, ref: "User" }],

    // Per-user "clear chat" — messages created before `clearedAt` are
    // hidden from that user only; nothing is actually removed, so the
    // other participant's view is unaffected.
    clearedFor: [
      {
        user: { type: Schema.Types.ObjectId, ref: "User" },
        clearedAt: Date,
      },
    ],

    // Lightweight voice-call presence for this conversation (who's
    // currently in the call). Actual audio is peer-to-peer WebRTC;
    // this just tracks who's joined so clients know who to connect to.
    call: {
      active: { type: Boolean, default: false },
      participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
      startedAt: Date,
    },
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });

module.exports = mongoose.model("Conversation", conversationSchema);
