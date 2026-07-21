const mongoose = require("mongoose");
const { Schema } = mongoose;

const applicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    resumeUrl: String,
    coverLetter: String,
    phone: String,
    email: String,
    status: { type: String, default: "submitted" }, // submitted | reviewed | rejected | accepted (future use)
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
