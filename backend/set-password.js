// Give an existing account a password: node set-password.js <email> <password>
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");

(async () => {
  const [email, password] = process.argv.slice(2);
  if (!email || !password || password.length < 8) throw new Error("Usage: node set-password.js <email> <password of 8+ characters>");
  await connectDB();
  const user = await User.findOne({ email: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
  if (!user) throw new Error("No account with that email");
  user.email = email.toLowerCase();
  user.passwordHash = await bcrypt.hash(password, 12);
  await user.save();
  console.log("Password set.");
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
