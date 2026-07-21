const mongoose = require("mongoose");
const { Schema } = mongoose;

const messageRequestSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    status: { type: String, default: "pending" }, // pending | accepted | declined (future use)
  },
  { timestamps: true }
);

module.exports = mongoose.model("MessageRequest", messageRequestSchema);
