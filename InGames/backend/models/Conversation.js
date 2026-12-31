const mongoose = require("mongoose");
const { Schema } = mongoose;

const conversationSchema = new Schema(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],

    isGroup: { type: Boolean, default: false },
    groupName: String,
    groupPhoto: String,

    // Only meaningful for 1:1 chats. A chat starts "pending" (an
    // Instagram-style message request) until the recipient
    // accepts it; the requester can keep messaging while it's pending,
    // but the recipient has to accept or decline before replying.
    // Groups skip this entirely — being added to a group is the
    // "acceptance".
    status: { type: String, enum: ["pending", "accepted"], default: "accepted" },
    requestedBy: { type: Schema.Types.ObjectId, ref: "User" },

    // Per-user "delete chat" — hides the conversation from that user's
    // list without touching it for anyone else.
    deletedFor: [{ type: Schema.Types.ObjectId, ref: "User" }],

    // Per-user pin: keeps the chat at the top of that user's list only.
    pinnedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],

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
