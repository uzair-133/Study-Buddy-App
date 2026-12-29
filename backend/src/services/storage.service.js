const path = require("path");
const fs = require("fs");
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const region = process.env.AWS_REGION || "ap-southeast-2";
const bucket = process.env.AWS_S3_BUCKET;

const s3 = new S3Client({
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const MIME_MAP = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".txt": "text/plain",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const buildS3Key = (originalName = "studyMaterialFile", folder = "studyBuddy/files", explicitContentType = "") => {
  const ext = path.extname(originalName).toLowerCase() || "";
  const baseName = path.basename(originalName, path.extname(originalName)).replace(/[^a-zA-Z0-9_-]/g, "_");
  const cleanFolder = String(folder).replace(/^\/+|\/+$/g, "");
  const uniqueName = `${baseName}_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`;
  return {
    key: cleanFolder ? `${cleanFolder}/${uniqueName}` : uniqueName,
    contentType: explicitContentType || MIME_MAP[ext] || "application/octet-stream",
  };
};

const getPublicUrl = (key) =>
  `https://${bucket}.s3.${region}.amazonaws.com/${key.split("/").map(encodeURIComponent).join("/")}`;

  // 1. Presigned PUT URL (Direct Browser/Mobile -> AWS S3 upload, bypasses Vercel 4.5MB limit!)
  const createPresignedUploadUrl = async ({
    originalName = "studyMaterialFile",
    contentType = "",
    folder = "studyBuddy/files",
    expiresIn = 300,
  }) => {
    if (!bucket) throw new Error("AWS_S3_BUCKET is not configured");

    const built = buildS3Key(originalName, folder, contentType);
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: built.key,
      ContentType: built.contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn });
    return {
      uploadUrl,
      fileUrl: getPublicUrl(built.key),
      key: built.key,
      contentType: built.contentType,
    };
  };

// 2. Buffer upload (Profile pictures / small server-side uploads)
const uploadFile = async (file, originalName = "studyMaterialFile", folder = "studyBuddy/files") => {
  if (!bucket) throw new Error("AWS_S3_BUCKET is not configured");

    const { key, contentType } = buildS3Key(originalName, folder);
    const body = Buffer.isBuffer(file) ? file : Buffer.from(file, "base64");

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );

  return { url: getPublicUrl(key), key };
};

// 3. Stream upload fallback (for legacy multipart requests)
const uploadFileStream = async (filePath, originalName = "studyMaterialFile", folder = "studyBuddy/files") => {
  if (!bucket) throw new Error("AWS_S3_BUCKET is not configured");

  const { key, contentType } = buildS3Key(originalName, folder);
  const fileStream = fs.createReadStream(filePath);
  const stat = await fs.promises.stat(filePath);

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: fileStream,
        ContentLength: stat.size,
        ContentType: contentType,
      })
    );
    return { url: getPublicUrl(key), key };
  } finally {
    fs.promises.unlink(filePath).catch((err) => {
      console.error("Temp file cleanup failed:", err.message);
    });
  }
};

// 4. Delete S3 file helper (auto cleanup when material is deleted)
const deleteFile = async (fileUrl) => {
  if (!bucket || !fileUrl || !fileUrl.includes(".amazonaws.com/")) return;
  try {
    const key = decodeURIComponent(fileUrl.split(".amazonaws.com/")[1]);
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  } catch (err) {
    console.warn("S3 delete warning:", err.message);
  }
};

module.exports = { createPresignedUploadUrl, uploadFile, uploadFileStream, deleteFile };
