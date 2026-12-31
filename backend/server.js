require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const connectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const { requireAuth } = require("./middleware/auth");
const authRoutes = require("./routes/authRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const profileRoutes = require("./routes/profileRoutes");
const eventRoutes = require("./routes/eventRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const followRoutes = require("./routes/followRoutes");
const gifRoutes = require("./routes/gifRoutes");
const postRoutes = require("./routes/postRoutes");
const chatRoutes = require("./routes/chatRoutes");
const peopleRoutes = require("./routes/peopleRoutes");
const callRoutes = require("./routes/callRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// Serve uploaded images/audio (mock storage — a real deployment would use S3/etc.)
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res, filePath) => {
      // Recordings from the comment box are audio-only WebM, but the
      // extension alone maps to video/webm.
      if (filePath.endsWith(".webm") && !filePath.endsWith("-video.webm")) res.setHeader("Content-Type", "audio/webm");
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  })
);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// Sign up / log in are public; everything after requireAuth needs a session.
app.use("/api", authRoutes);
app.use("/api", requireAuth, profileRoutes, eventRoutes, notificationRoutes, followRoutes, gifRoutes, postRoutes, chatRoutes, peopleRoutes, callRoutes, uploadRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Set JWT_SECRET (32+ random characters) in backend/.env");
  process.exit(1);
}

module.exports = app;

// Only listen when run directly; tests import the app instead.
if (require.main === module) {
  connectDB()
    .then(() => app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`)))
    .catch((err) => {
      console.error("Failed to connect to MongoDB:", err.message);
      process.exit(1);
    });
}
