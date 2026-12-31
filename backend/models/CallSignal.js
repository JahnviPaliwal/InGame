const mongoose = require("mongoose");
const { Schema } = mongoose;

// A dumb relay for WebRTC signaling. Actual audio never touches the
// server — this just lets two browsers exchange the offer/answer/ICE
// candidates they need to open a direct peer-to-peer connection.
// Clients poll for signals addressed to them instead of using a
// websocket, consistent with how chat messages are fetched elsewhere
// in this app.
const callSignalSchema = new Schema(
  {
    conversation: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    from: { type: Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["offer", "answer", "candidate"], required: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

callSignalSchema.index({ conversation: 1, to: 1, createdAt: 1 });

// Signals are short-lived — once delivered they're just clutter, and a
// TTL index keeps the collection from growing forever if a client
// never polls them out.
callSignalSchema.index({ createdAt: 1 }, { expireAfterSeconds: 300 });

module.exports = mongoose.model("CallSignal", callSignalSchema);
