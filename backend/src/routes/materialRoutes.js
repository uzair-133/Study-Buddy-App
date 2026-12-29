const express = require("express");
const router = express.Router();
const {
  getPresignedUploadUrl,
  uploadMaterial,
  getMaterial,
  deleteMaterial,
  summarizeChapterMaterials,
  summarizeMaterialFile,
} = require("../controller/materialController");
const multer = require("multer");
const path = require("path");
const os = require("os");
const authMiddleware = require("../middleware/authMiddleware");
const { aiLimit } = require("../middleware/rateLimiter");

// OS ke temp folder me stream write hoga (0 RAM consumption per file)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, os.tmpdir());
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max file size limit
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Allowed: PDF, images (JPG/PNG/WEBP), TXT, DOC/DOCX, PPT/PPTX."));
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

// POST /api/material/presign (Direct Browser/Mobile -> AWS S3 Presigned PUT URL)
router.post("/presign", authMiddleware.authStudent, getPresignedUploadUrl);

// POST /api/material/uploadMaterial (accepts JSON { fileUrl } after direct S3 PUT, or legacy multipart)
router.post(
  "/uploadMaterial",
  authMiddleware.authStudent,
  (req, res, next) => {
    if (req.is("multipart/form-data")) {
      return uploadMiddleware(req, res, next);
    }
    next();
  },
  uploadMaterial
);

// GET /api/material/materials
router.get("/materials", authMiddleware.authStudent, getMaterial);

// DELETE /api/material/materials/:materialId
router.delete("/materials/:materialId", authMiddleware.authStudent, deleteMaterial);

// POST /api/material/summarize/:chapterId
router.post("/summarize/:chapterId", authMiddleware.authStudent, aiLimit, summarizeChapterMaterials);

// POST /api/material/summarize-file/:materialId
router.post("/summarize-file/:materialId", authMiddleware.authStudent, aiLimit, summarizeMaterialFile);

module.exports = router;
