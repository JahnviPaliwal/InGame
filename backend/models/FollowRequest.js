const mongoose = require("mongoose");
const { Schema } = mongoose;

// A pending request to follow someone. Nothing is added to `following` /
// `followers` until the recipient accepts; declining or cancelling simply
// deletes the request. Following is separate from friendship and from chat
// requests — none of them grants any of the others.
const followRequestSchema = new Schema(
  {
    requester: { type: Schema.Types.ObjectId, ref: "User", required: true },
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

followRequestSchema.index({ requester: 1, recipient: 1 }, { unique: true });
followRequestSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model("FollowRequest", followRequestSchema);
