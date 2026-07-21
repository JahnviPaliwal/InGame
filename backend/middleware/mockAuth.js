const User = require("../models/User");

let cachedMockUserId = null;

// Stands in for real authentication. There's no login/signup in this base
// layer, so every request is treated as coming from one mock "logged in"
// user. Every controller reads req.userId the same way it would once real
// auth (JWT/session) is added — so swapping this middleware out later
// won't require touching the route handlers.
async function mockAuth(req, res, next) {
  try {
    if (!cachedMockUserId) {
      const firstUser = await User.findOne().sort({ createdAt: 1 });
      if (!firstUser) {
        throw new Error("No users found. Run `npm run seed` before starting the server.");
      }
      cachedMockUserId = firstUser._id.toString();
    }
    req.userId = cachedMockUserId;
    next();
  } catch (err) {
    next(err);
  }
}

// Called after the mock user deletes their own account, so the next
// request picks a fresh (still-existing) user instead of a deleted id.
function resetMockUserCache() {
  cachedMockUserId = null;
}

module.exports = mockAuth;
module.exports.resetMockUserCache = resetMockUserCache;
