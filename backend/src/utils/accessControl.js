const mongoose = require("mongoose");
const subjectModel = require("../models/subjectModel");
const chapterModel = require("../models/chapterModal");
const classMemberShipModel = require("../models/classMembershipModel");
const classModel = require("../models/classModel");

// Check karta hai ke ID valid MongoDB ObjectId hai ya nahi
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Check karta hai ke user is subject ko dekh sakta hai ya nahi
const canAccessSubject = async (subject, userId, role) => {
  if (!subject) return false;
  if (role === "admin") return true;

  // Agar user khud owner hai (student ya teacher)
  if (String(subject.studentId) === String(userId)) return true;
  if (String(subject.teacherId) === String(userId)) return true;

  // Agar subject kisi class ka hai to class teacher ya joined student check karo
  if (subject.classId) {
    if (role === "teacher") {
      const ownsClass = await classModel.exists({ _id: subject.classId, teacherId: userId });
      return Boolean(ownsClass);
    }
    const isMember = await classMemberShipModel.exists({ studentId: userId, classId: subject.classId });
    return Boolean(isMember);
  }

  return false;
};

// Check karta hai ke user is chapter ko dekh sakta hai ya nahi
const canAccessChapter = async (chapter, userId, role) => {
  if (!chapter) return false;
  if (role === "admin") return true;

  if (String(chapter.studentId) === String(userId)) return true;
  if (String(chapter.teacherId) === String(userId)) return true;

  if (chapter.subjectId) {
    const subject = await subjectModel.findById(chapter.subjectId).lean();
    return canAccessSubject(subject, userId, role);
  }

  return false;
};

// Check karta hai ke user is material ko dekh sakta hai ya nahi
const canAccessMaterial = async (material, userId, role) => {
  if (!material) return false;
  if (role === "admin") return true;

  if (String(material.studentId) === String(userId)) return true;
  if (String(material.teacherId) === String(userId)) return true;

  if (material.chapterId) {
    const chapter = await chapterModel.findById(material.chapterId).lean();
    if (await canAccessChapter(chapter, userId, role)) return true;
  }

  if (material.subjectId) {
    const subject = await subjectModel.findById(material.subjectId).lean();
    return canAccessSubject(subject, userId, role);
  }

  return false;
};

module.exports = {
  isValidObjectId,
  canAccessSubject,
  canAccessChapter,
  canAccessMaterial,
};
