// Named accounts with their own logins, all bonded with each other. Safe to run again.
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { bond } = require("./demoBonds");

const ACCOUNTS = [
  { name: "Demo Player", email: "demo@ingames.test", password: "demo1234", game: "Valorant" },
  { name: "Aarav Sharma", email: "aarav@ingames.test", password: "aarav@2026", game: "PUBG" },
  { name: "Priya Mehta", email: "priya@ingames.test", password: "priya@2026", game: "Apex Legends" },
  { name: "Rahul Verma", email: "rahul@ingames.test", password: "rahul@2026", game: "Counter-Strike 2" },
  { name: "Neha Singh", email: "neha@ingames.test", password: "neha@2026", game: "Minecraft" },
];

async function createAccounts(accounts) {
  const ids = [];
  for (const { name, email, password, game } of accounts) {
    const passwordHash = await bcrypt.hash(password, 12);
    let user = await User.findOne({ email: email.toLowerCase() });
    if (user) await User.updateOne({ _id: user._id }, { passwordHash });
    else {
      const games = game ? [{ game, level: "Intermediate" }] : [];
      user = await User.create({ name, email, passwordHash, games, headline: game });
    }
    ids.push(user._id);
  }
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) await bond(ids[i], ids[j]);
  }
}

module.exports = { ACCOUNTS, createAccounts };
