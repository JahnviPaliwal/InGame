// Adds login accounts without deleting anything.
//   node create-accounts.js                             the five demo accounts
//   node create-accounts.js "Full Name" email password  one account of your own
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { ACCOUNTS, createAccounts } = require("./utils/demoAccounts");

(async () => {
  const [name, email, password] = process.argv.slice(2);
  if (name && (!email || !password || password.length < 8)) {
    throw new Error('Usage: node create-accounts.js "Full Name" email password(8+ characters)');
  }
  if (!name && process.env.NODE_ENV === "production") throw new Error("Demo passwords are public; not for production.");
  const accounts = name ? [{ name, email, password }] : ACCOUNTS;
  await connectDB();
  await createAccounts(accounts);
  console.log(accounts.map((a) => `${a.email} is ready`).join("\n"));
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
