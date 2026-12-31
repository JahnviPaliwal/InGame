const mongoose = require("mongoose");
const { Schema } = mongoose;

// Someone asking to join a game event ("Apply"). Approving one ONLY gives
// that person a spot in the game — it never creates a chat, a follow or a
// friendship. Those each have their own consent flow.
const joinRequestSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: "GameEvent", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: ["pending", "approved", "declined"], default: "pending" },
    decidedAt: Date,
  },
  { timestamps: true }
);

joinRequestSchema.index({ event: 1, user: 1 }, { unique: true });
joinRequestSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("JoinRequest", joinRequestSchema);
