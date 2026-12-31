const express = require("express");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const User = require("../models/User");
const { requireAuth, startSession, endSession } = require("../middleware/auth");

const router = express.Router();
// Slows down password guessing.
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: "Too many attempts, try again later" } });

const text = (v) => (typeof v === "string" ? v.trim() : "");
const password = (v) => (typeof v === "string" ? v : "");

router.post("/auth/signup", limiter, async (req, res, next) => {
  try {
    const name = text(req.body.name);
    const email = text(req.body.email).toLowerCase();
    const pass = password(req.body.password);
    if (!name || name.length > 60) return res.status(400).json({ message: "Enter your name (up to 60 characters)" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return res.status(400).json({ message: "Enter a valid email" });
    // bcrypt only reads the first 72 bytes.
    if (pass.length < 8 || Buffer.byteLength(pass) > 72) return res.status(400).json({ message: "Password must be 8 to 72 characters" });
    if (await User.exists({ email })) return res.status(409).json({ message: "That email is already registered" });

    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(pass, 12) });
    startSession(res, user._id);
    res.status(201).json({ _id: user._id });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "That email is already registered" });
    next(err);
  }
});

router.post("/auth/login", limiter, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: text(req.body.email).toLowerCase() }).select("+passwordHash");
    const ok = user?.passwordHash && (await bcrypt.compare(password(req.body.password), user.passwordHash));
    if (!ok) return res.status(401).json({ message: "Wrong email or password" });
    startSession(res, user._id);
    res.json({ _id: user._id });
  } catch (err) {
    next(err);
  }
});

router.post("/auth/logout", (_req, res) => {
  endSession(res);
  res.status(204).send();
});

router.get("/auth/me", requireAuth, (req, res) => res.json({ _id: req.userId }));

module.exports = router;
