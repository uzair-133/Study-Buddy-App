const fs = require("fs");
const materialModal = require("../models/materialModal");
const chapterModel = require("../models/chapterModal");
const subjectModel = require("../models/subjectModel");
const classModel = require("../models/classModel");
const {
  createPresignedUploadUrl,
  uploadFileStream,
  deleteFile,
} = require("../services/storage.service");
const geminiService = require("../services/gemini.service");
const redis = require("../db/redis");
const {
  isValidObjectId,
  canAccessChapter,
  canAccessMaterial,
} = require("../utils/accessControl");

// Helper to safely clean up temp file if validation or process fails
const cleanupTempFile = async (filePath) => {
  if (filePath) {
    try {
      await fs.promises.unlink(filePath);
    } catch (_) {
      // file might already be deleted
    }
  }
};

const ALLOWED_PRESIGN_TYPES = new Set([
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

// 0. Generate AWS S3 Presigned PUT URL for Direct Client Upload (Supports 25MB+ on Vercel!)
const getPresignedUploadUrl = async (req, res) => {
  try {
    const { fileName, contentType, fileSize } = req.body;
    if (!fileName) {
      return res.status(400).json({ message: "fileName is required" });
    }
    if (fileSize && Number(fileSize) > 25 * 1024 * 1024) {
      return res.status(400).json({ message: "File size exceeds the 25MB limit." });
    }
    if (contentType && !ALLOWED_PRESIGN_TYPES.has(contentType)) {
      return res.status(400).json({
        message: "Unsupported file type. Allowed: PDF, images (JPG/PNG/WEBP), TXT, DOC/DOCX, PPT/PPTX.",
      });
    }

    const presigned = await createPresignedUploadUrl({
      originalName: fileName,
      contentType: contentType || "",
      folder: "studyBuddy/files",
    });

    res.status(200).json({
      success: true,
      ...presigned,
    });
  } catch (err) {
    console.error("Presign Error:", err);
    res.status(500).json({ message: "Failed to generate upload URL" });
  }
};

// 1. Upload Study Material Controller (Supports Direct S3 fileUrl JSON OR legacy Multer multipart)
const uploadMaterial = async (req, res) => {
  const file = req.file;

  try {
      const { category, chapterId, subjectId, fileUrl: directFileUrl } = req.body;
      const fileName = req.body.fileName || file?.originalname;

      if (!file && !directFileUrl) {
        return res.status(400).json({ message: "File or fileUrl is required" });
      }

      if (!category || !chapterId || !subjectId) {
        await cleanupTempFile(file?.path);
        return res.status(400).json({ message: "category, chapterId, and subjectId are required" });
      }

      let finalFileUrl = directFileUrl;
      if (!finalFileUrl && file) {
        // Legacy fallback: stream from temp file to AWS S3
        const result = await uploadFileStream(file.path, fileName, "studyBuddy/files");
        finalFileUrl = result.url;
      } else if (finalFileUrl && !String(finalFileUrl).includes(".amazonaws.com/")) {
        return res.status(400).json({ message: "Invalid S3 file URL" });
      }

      const userId = req.user.id || req.user._id;
      const isTeacher = req.user.role === "teacher";

      const material = await materialModal.create({
        fileName: fileName || "Untitled Material",
        fileUrl: finalFileUrl,
        category,
        studentId: isTeacher ? null : userId,
        teacherId: isTeacher ? userId : null,
        chapterId,
        subjectId,
      });


      const keys = await redis.keys(`material:${subjectId}:${chapterId}:*`);
      if (keys.length > 0) {
        await redis.del(keys);
      }

      // Invalidate user's general materials cache & chapter summary cache
      await redis.del(`summary:chapter:${chapterId}`);
      const userKeys = await redis.keys(`material:${userId}:*`);
      if (userKeys.length > 0) {
        await redis.del(userKeys);
      }

      res.status(201).json({
        message: "Material Uploaded Successfully",
        material,
      });
    } catch (err) {
      if (file?.path) {
        await cleanupTempFile(file.path);
      }
      console.error("Upload Material Error:", err);
      res.status(500).json({ message: "Internal server error", error: err.message });
    }
  };

  // 2. Get Study Materials Controller
  const getMaterial = async (req, res) => {
    try {
      const { chapterId, subjectId, category, page: pageQuery, limit: limitQuery } = req.query;
      const userId = req.user.id || req.user._id;

      const filter = {};
      if (chapterId) filter.chapterId = chapterId;
      if (subjectId) filter.subjectId = subjectId;
      if (category) filter.category = category;

      // Agar specific chapter/subject na ho to sirf user ke active subjects ke materials laye
      if (!chapterId && !subjectId) {
        const userSubjects = await subjectModel
          .find({ $or: [{ studentId: userId }, { teacherId: userId }] })
          .select("_id classId")
          .lean();
        const classIds = userSubjects.map((s) => s.classId).filter(Boolean);
        const validClassIds = new Set(
          (await classModel.find({ _id: { $in: classIds } }).select("_id").lean()).map((c) =>
            String(c._id)
          )
        );
        const validSubjectIds = userSubjects
          .filter((s) => !s.classId || validClassIds.has(String(s.classId)))
          .map((s) => s._id);

        filter.$or = [{ studentId: userId }, { teacherId: userId }];
        filter.subjectId = { $in: validSubjectIds };
      }

      // Pagination Validation
      if (
        pageQuery !== undefined &&
        (!/^[1-9]\d*$/.test(pageQuery) ||
          !Number.isSafeInteger(Number(pageQuery)))
      ) {
        return res.status(400).json({
          success: false,
          message: "Page must be a positive integer",
        });
      }

      if (
        limitQuery !== undefined &&
        (!/^[1-9]\d*$/.test(limitQuery) ||
          !Number.isSafeInteger(Number(limitQuery)) ||
          Number(limitQuery) > 50)
      ) {
        return res.status(400).json({
          success: false,
          message: "Limit must be between 1 and 50",
        });
      }

      const limit = Number(limitQuery ?? 10);
      const page = Number(pageQuery ?? 1);
      const skip = (page - 1) * limit;


      const cachekey = `material:${subjectId || userId}:${chapterId || "all"}:${category || "all"}:${page}:${limit}`;
      const cached = await redis.get(cachekey);
      if (cached) {
        return res.status(200).json(JSON.parse(cached));
      }

      const totalMaterial = await materialModal.countDocuments(filter);
      const totalPages = Math.ceil(totalMaterial / limit);

      if (totalMaterial === 0) {
        return res.status(200).json({
          success: true,
          message: "No materials found",
          materials: [],
          currentPage: page,
          limit,
          totalMaterial: 0,
          totalPages: 0,
        });
      }

      if (page > totalPages) {
        return res.status(400).json({
          success: false,
          message: "Requested page is not available",
          totalPages,
        });
      }

      const materials = await materialModal
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const responseData = {
        success: true,
        message: "Materials fetched successfully",
        materials,
        currentPage: page,
        limit,
        totalMaterial,
        totalPages,
      };

      await redis.set(cachekey, JSON.stringify(responseData), "EX", 300);
      return res.status(200).json(responseData);
    } catch (err) {
      res.status(500).json({ message: "Internal server error", error: err.message });
    }
  };

  // 3. Delete Study Material Controller
  const deleteMaterial = async (req, res) => {
    try {
      if (!isValidObjectId(req.params.materialId)) {
        return res.status(400).json({ message: "Invalid materialId" });
      }
      const userId = req.user.id || req.user._id;
      const material = await materialModal.findOneAndDelete({
        _id: req.params.materialId,
        $or: [{ studentId: userId }, { teacherId: userId }],
      });

      if (!material) {
        return res.status(404).json({ message: "Material not found or unauthorized" });
      }

      // S3 bucket se bhi file clean up karein
      await deleteFile(material.fileUrl);


      if (material.subjectId && material.chapterId) {
        await redis.del(`summary:chapter:${material.chapterId}`);
        const keys = await redis.keys(`material:${material.subjectId}:${material.chapterId}:*`);
        if (keys.length > 0) {
          await redis.del(keys);
        }
      }
      await redis.del(`summary:material:${req.params.materialId}`);

      // ⚡ Invalidate user's general materials cache
      const userKeys = await redis.keys(`material:${userId}:*`);
      if (userKeys.length > 0) {
        await redis.del(userKeys);
      }

      res.status(200).json({
        message: "Material deleted successfully",
        material,
      });
    } catch (err) {
      res.status(500).json({ message: "Internal server error", error: err.message });
    }
  };

  // 4. AI Summarize Chapter Materials Controller
  const summarizeChapterMaterials = async (req, res) => {
    try {
      const { chapterId } = req.params;
      if (!chapterId || !isValidObjectId(chapterId)) {
        return res.status(400).json({ success: false, message: "Valid chapterId is required" });
      }

      const chapter = await chapterModel.findById(chapterId).lean();
      if (!chapter) {
        return res.status(404).json({ success: false, message: "Chapter not found" });
      }

      const userId = req.user.id || req.user._id;
      const allowed = await canAccessChapter(chapter, userId, req.user.role);
      if (!allowed) {
        return res.status(403).json({ success: false, message: "You do not have access to this chapter" });
      }

      const cacheKey = `summary:chapter:${chapterId}`;
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.status(200).json({
          success: true,
          cached: true,
          summary: JSON.parse(cached),
        });
      }

      const chapterMaterials = await materialModal
        .find({ chapterId })
        .sort({ createdAt: -1 })
        .lean();

      if (chapterMaterials.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Upload at least one material in this chapter to summarize.",
        });
      }

      const latestMaterial = chapterMaterials[0];
      let fileBuffer = null;
      let mimeType = "application/pdf";

      if (latestMaterial?.fileUrl) {
        try {
          const fileRes = await fetch(latestMaterial.fileUrl);
          if (fileRes.ok) {
            fileBuffer = Buffer.from(await fileRes.arrayBuffer());
            mimeType = fileRes.headers.get("content-type") || "application/pdf";
          }
        } catch (fetchErr) {
          console.warn("Summarize file fetch warning:", fetchErr.message);
        }
      }

      const summary = await geminiService.summarizeChapterContent({
        chapterTitle: chapter?.title || "Chapter",
        materialNames: chapterMaterials.map((m) => m.fileName).filter(Boolean),
        fileBuffer,
        mimeType,
      });

      await redis.set(cacheKey, JSON.stringify(summary), "EX", 3600);

      return res.status(200).json({
        success: true,
        cached: false,
        summary,
      });
    } catch (err) {
      console.error("Summarize Chapter Error:", err);
      return res.status(500).json({
        success: false,
        message: err.message || "Failed to summarize chapter materials",
      });
    }
  };

  const inferSupportedMimeType = (headerType, fileName = "") => {
    const cleanHeader = (headerType || "").split(";")[0].trim().toLowerCase();
    const supported = ["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"];
    if (supported.includes(cleanHeader)) return cleanHeader;

    const lower = fileName.toLowerCase();
    if (lower.endsWith(".pdf")) return "application/pdf";
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".txt")) return "text/plain";
    return null;
  };

  // 5. AI Summarize Single Material File Controller
  const summarizeMaterialFile = async (req, res) => {
    try {
      const { materialId } = req.params;
      if (!materialId || !isValidObjectId(materialId)) {
        return res.status(400).json({ success: false, message: "Valid materialId is required" });
      }

      const material = await materialModal.findById(materialId).lean();
      if (!material) {
        return res.status(404).json({ success: false, message: "Material not found" });
      }

      const userId = req.user.id || req.user._id;
      const allowed = await canAccessMaterial(material, userId, req.user.role);
      if (!allowed) {
        return res.status(403).json({ success: false, message: "You do not have access to this material" });
      }

      const cacheKey = `summary:material:${materialId}`;
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.status(200).json({
          success: true,
          cached: true,
          summary: JSON.parse(cached),
        });
      }

      const chapter = material.chapterId
        ? await chapterModel.findById(material.chapterId).select("title").lean()
        : null;

      let fileBuffer = null;
      let mimeType = null;

      if (material.fileUrl) {
        try {
          const fileRes = await fetch(material.fileUrl);
          if (fileRes.ok) {
            const detectedMime = inferSupportedMimeType(
              fileRes.headers.get("content-type"),
              material.fileName
            );
            if (detectedMime) {
              const buf = Buffer.from(await fileRes.arrayBuffer());
              if (buf.length <= 12 * 1024 * 1024) {
                fileBuffer = buf;
                mimeType = detectedMime;
              }
            }
          }
        } catch (fetchErr) {
          console.warn("Summarize file fetch warning:", fetchErr.message);
        }
      }

      const summary = await geminiService.summarizeChapterContent({
        chapterTitle: `${chapter?.title || "Study Material"} - ${material.fileName}`,
        materialNames: [material.fileName],
        fileBuffer,
        mimeType,
      });

      const resultPayload = { ...summary, fileName: material.fileName };
      await redis.set(cacheKey, JSON.stringify(resultPayload), "EX", 3600);

      return res.status(200).json({
        success: true,
        cached: false,
        summary: resultPayload,
      });
    } catch (err) {
      console.error("Summarize Material File Error:", err);
      return res.status(500).json({
        success: false,
        message: err.message || "Failed to summarize material",
      });
    }
  };

  module.exports = {
    getPresignedUploadUrl,
    uploadMaterial,
    getMaterial,
    deleteMaterial,
    summarizeChapterMaterials,
    summarizeMaterialFile,
  };
