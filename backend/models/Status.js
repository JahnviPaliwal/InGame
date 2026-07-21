const mongoose = require("mongoose");
const { Schema } = mongoose;

// A "status" (WhatsApp) / "story" (Instagram) — either a short piece of
// text on a colored background, or an image, that disappears on its own
// after 24 hours. It's a separate collection (not embedded on User)
// specifically because it's ephemeral and has its own lifecycle — a
// TTL index does the expiring for us, no cron job needed.
const statusSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["image", "text"], required: true },
    content: { type: String, required: true }, // image URL, or the status text itself
    backgroundColor: String, // for text statuses — a WhatsApp/Instagram-style solid background
  },
  { timestamps: true }
);

statusSchema.index({ user: 1, createdAt: -1 });
statusSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 }); // 24 hours

module.exports = mongoose.model("Status", statusSchema);
