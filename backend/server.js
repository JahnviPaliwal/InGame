require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const connectDB = require("./config/db");
const mockAuth = require("./middleware/mockAuth");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const profileRoutes = require("./routes/profileRoutes");
const jobRoutes = require("./routes/jobRoutes");
const postRoutes = require("./routes/postRoutes");
const chatRoutes = require("./routes/chatRoutes");
const peopleRoutes = require("./routes/peopleRoutes");
const callRoutes = require("./routes/callRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const statusRoutes = require("./routes/statusRoutes");

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());
app.use(morgan("dev"));

// Serve uploaded resumes (mock storage — a real deployment would use S3/etc.)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

// mockAuth stands in for real authentication until that module is built.
app.use("/api", mockAuth, profileRoutes);
app.use("/api", mockAuth, jobRoutes);
app.use("/api", mockAuth, postRoutes);
app.use("/api", mockAuth, chatRoutes);
app.use("/api", mockAuth, peopleRoutes);
app.use("/api", mockAuth, callRoutes);
app.use("/api", mockAuth, uploadRoutes);
app.use("/api", mockAuth, statusRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
