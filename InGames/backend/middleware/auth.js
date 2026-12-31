const jwt = require("jsonwebtoken");
const User = require("../models/User");

const COOKIE = "ingames_token";
const cookieOptions = () => ({ httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });

function startSession(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" });
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: 7 * 24 * 60 * 60 * 1000 });
}

function endSession(res) {
  res.clearCookie(COOKIE, cookieOptions());
}

// Sets req.userId from the signed session cookie, or answers 401.
async function requireAuth(req, res, next) {
  try {
    let userId;
    try {
      userId = jwt.verify(req.cookies[COOKIE], process.env.JWT_SECRET, { algorithms: ["HS256"] }).sub;
    } catch {
      return res.status(401).json({ message: "Please log in" });
    }
    if (!(await User.exists({ _id: userId }))) return res.status(401).json({ message: "Please log in" });
    req.userId = userId;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth, startSession, endSession };
