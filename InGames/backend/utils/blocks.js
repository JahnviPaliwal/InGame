const User = require("../models/User");

// True if either user has blocked the other.
async function areBlocked(idA, idB) {
  const [a, b] = await Promise.all([
    User.findOne({ _id: idA, blockedUsers: idB }, "_id"),
    User.findOne({ _id: idB, blockedUsers: idA }, "_id"),
  ]);
  return Boolean(a || b);
}

// True if the two follow each other.
async function areBonded(idA, idB) {
  return Boolean(await User.exists({ _id: idA, following: idB, followers: idB }));
}

module.exports = { areBlocked, areBonded };
