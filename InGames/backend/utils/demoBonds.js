// Demo data: makes two users follow each other (a bond). Safe to repeat.
const User = require("../models/User");

async function bond(a, b) {
  await User.updateOne({ _id: a }, { $addToSet: { following: b, followers: b } });
  await User.updateOne({ _id: b }, { $addToSet: { following: a, followers: a } });
}

// `me` gets 12 bonds, and everyone else gets 3 more among themselves.
async function addDemoBonds(users) {
  const [me, ...others] = users;
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  for (const u of shuffled.slice(0, 12)) await bond(me._id, u._id);
  for (let i = 0; i < others.length; i++) {
    for (let step = 1; step <= 3; step++) {
      const other = others[(i + step * 2) % others.length];
      if (String(other._id) !== String(others[i]._id)) await bond(others[i]._id, other._id);
    }
  }
}

module.exports = { bond, addDemoBonds };
