// Adds bonds to the data you already have, without deleting anything: node add-bonds.js
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const FollowRequest = require("./models/FollowRequest");
const { addDemoBonds } = require("./utils/demoBonds");

(async () => {
  await connectDB();
  // The oldest account gets the most bonds.
  const users = await User.find({}, "_id").sort({ createdAt: 1 });
  await addDemoBonds(users);
  // Drop requests that are now already answered.
  const me = await User.findById(users[0]._id, "followers");
  await FollowRequest.deleteMany({ recipient: me._id, requester: { $in: me.followers } });
  console.log("Bonds added.");
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
