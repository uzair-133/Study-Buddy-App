const express = require("express");
const router = express.Router();
const multer = require("multer");

const ALLOWED_QUIZ_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max file upload limit
  fileFilter: (req, file, cb) => {
    if (ALLOWED_QUIZ_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Allowed: PDF, JPG, PNG, WEBP, TXT."));
    }
  },
});

const uploadMiddleware = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message || "Invalid file upload" });
    }
    if (req.files && req.files.length > 0) {
      req.file = req.files[0];
    }
    next();
  });
};

const {
  generateQuiz,
  submitQuizResult,
  getStudentQuizzes,
  getQuizById,
  deleteQuiz,
  askAssistant,
  getQuizStats,
  generateFlashcards,
} = require("../controller/quizController");
const { authStudent } = require("../middleware/authMiddleware");
const { aiLimit } = require("../middleware/rateLimiter");

// Single endpoint for generating quizzes (MCQ or Question Only mode) with optional PDF file upload
// /api/quiz/generate
router.post("/generate", authStudent, aiLimit, uploadMiddleware, generateQuiz);

// Generate AI flashcards
// /api/quiz/flashcards
router.post("/flashcards", authStudent, aiLimit, uploadMiddleware, generateFlashcards);

// Ask AI Assistant follow-up question
// /api/quiz/ask-assistant
router.post("/ask-assistant", authStudent, aiLimit, askAssistant);

// Submit quiz score / user answers
// /api/quiz/submit/:id
router.post("/submit/:id", authStudent, submitQuizResult);

// Get student quiz history
// /api/quiz/history
router.get("/history", authStudent, getStudentQuizzes);

// Get quiz performance stats (defined before /:id)
// /api/quiz/stats
router.get("/stats", authStudent, getQuizStats);

// Get single quiz by ID
// /api/quiz/:id
router.get("/:id", authStudent, getQuizById);

// Delete quiz from history
// /api/quiz/:id
router.delete("/:id", authStudent, deleteQuiz);

module.exports = router;
