const express = require("express");
const app = express();
app.set('trust proxy', 1);

const helmet = require('helmet')
const compression = require('compression')
const authRoutes = require("./routes/authRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminroutes = require("./routes/adminRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const cookieParser = require("cookie-parser");
const materialRoutes = require("./routes/materialRoutes");
const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const searchRoutes = require("./routes/searchRoutes");
const quizRoutes = require("./routes/quizRoutes");
const classRoutes = require("./routes/classRoutes");
const { apiLimit } = require("./middleware/rateLimiter");
const cors = require("cors");
const mongoose = require("mongoose");
const ConnectToDb = require("./db/db");

app.use(async (req, res, next) => {
  await ConnectToDb();
  next();
});

const isProduction = process.env.NODE_ENV === "production" || !!process.env.VERCEL;

const normalizeOrigin = (url) => (url ? url.trim().replace(/\/+$/, "") : "");

const envOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = [
  normalizeOrigin(process.env.FRONTEND_URL),
  ...envOrigins,
  ...(!isProduction
    ? [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
      ]
    : []),
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    const normalized = normalizeOrigin(origin);
    const isLocalDevOrigin =
      !isProduction && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalized);

    if (!origin || allowedOrigins.includes(normalized) || isLocalDevOrigin) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use(helmet({
  // because our frontend and backend are in different port
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(compression());
app.use("/api", apiLimit);

app.use("/api/auth", authRoutes);

app.use("/api/teacher", teacherRoutes);

app.use("/api/student", studentRoutes);

app.use("/api/admin", adminroutes);

app.use("/api/subject", subjectRoutes);

app.use("/api/chapter", chapterRoutes);

app.use("/api/material", materialRoutes);

app.use("/api/task", taskRoutes);

app.use("/api/user", userRoutes);

app.use("/api/search", searchRoutes);

app.use("/api/quiz", quizRoutes);

app.use("/api/class", classRoutes);

app.get("/", async (req, res) => {
  await ConnectToDb();
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: "success",
    message: "StowRack Study Backend API is running successfully on Vercel!",
    database: isDbConnected ? "Connected" : "Disconnected",
  });
});

module.exports = app;
