const mongoose = require("mongoose");
const subjectModel = require("../models/subjectModel");
const chapterModel = require("../models/chapterModal");
const classMemberShipModel = require("../models/classMembershipModel");
const classModel = require("../models/classModel");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const canAccessSubject = async (subject, userId, role) => {
  if (!subject) return false;
  if (role === "admin") return true;

  const uid = String(userId);
  if (subject.studentId && String(subject.studentId) === uid) return true;
  if (subject.teacherId && String(subject.teacherId) === uid) return true;

  if (subject.classId) {
    if (role === "teacher") {
      const ownsClass = await classModel.exists({ _id: subject.classId, teacherId: userId });
      return Boolean(ownsClass);
    }
    const isMember = await classMemberShipModel.exists({
      studentId: userId,
      classId: subject.classId,
    });
    return Boolean(isMember);
  }

  return false;
};

const canAccessChapter = async (chapter, userId, role) => {
  if (!chapter) return false;
  if (role === "admin") return true;

  const uid = String(userId);
  if (chapter.studentId && String(chapter.studentId) === uid) return true;
  if (chapter.teacherId && String(chapter.teacherId) === uid) return true;

  if (chapter.subjectId) {
    const subject = await subjectModel.findById(chapter.subjectId).lean();
    return canAccessSubject(subject, userId, role);
  }

  return false;
};

const canAccessMaterial = async (material, userId, role) => {
  if (!material) return false;
  if (role === "admin") return true;

  const uid = String(userId);
  if (material.studentId && String(material.studentId) === uid) return true;
  if (material.teacherId && String(material.teacherId) === uid) return true;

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
