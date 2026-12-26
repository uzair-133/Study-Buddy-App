const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");

const ConnectToDb = require("./db/db");
const { corsOptions } = require("./config/cors");
const { apiLimit } = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const materialRoutes = require("./routes/materialRoutes");
const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const searchRoutes = require("./routes/searchRoutes");
const quizRoutes = require("./routes/quizRoutes");
const classRoutes = require("./routes/classRoutes");

const app = express();
app.set("trust proxy", 1);

// Core middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression());
app.use("/api", apiLimit);

// Ensure MongoDB is connected on each serverless invocation
app.use(async (req, res, next) => {
  if (req.path === "/health") return next();
  try {
    await ConnectToDb();
    next();
  } catch {
    res.status(503).json({ success: false, message: "Database temporarily unavailable" });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/subject", subjectRoutes);
app.use("/api/chapter", chapterRoutes);
app.use("/api/material", materialRoutes);
app.use("/api/task", taskRoutes);
app.use("/api/user", userRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/class", classRoutes);

// Health & Root
app.get("/health", async (req, res) => {
  try { await ConnectToDb(); } catch (_) {}
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "disconnected",
    uptime: Math.floor(process.uptime()),
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "StowRack Study Backend API is running!",
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
  });
});

// 404 & Error Handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
