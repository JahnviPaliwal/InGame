const mongoose = require("mongoose");
const { Schema } = mongoose;

const TYPES = [
  "event_invite", // to a bond the host invited
  "join_request", // to the host: people applied to your event (count is computed live)
  "request_approved", // to the applicant
  "request_declined", // to the applicant
  "player_left", // to the host: an approved player left
  "event_cancelled", // to applicants of a cancelled event
  "friend_request", // to the recipient
  "friend_accepted", // to the requester
  "follow_request", // to the person someone wants to follow
  "follow_accepted", // to the person whose follow request was accepted
];

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true }, // recipient
    type: { type: String, enum: TYPES, required: true },
    actor: { type: Schema.Types.ObjectId, ref: "User" },
    event: { type: Schema.Types.ObjectId, ref: "GameEvent" },
    // Snapshot so the notification still reads correctly if the event is deleted.
    eventTitle: String,
    followRequest: { type: Schema.Types.ObjectId, ref: "FollowRequest" },
    outcome: String, // set to "accepted" on a follow_request once it has been accepted
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, updatedAt: -1 });
notificationSchema.index({ user: 1, read: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
