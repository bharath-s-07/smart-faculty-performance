const feedbackService = require("../services/feedbackService");
const ApiError = require("../utils/ApiError");
const { Teacher } = require("../models");

async function createFeedback(req, res, next) {
  try {
    const created = await feedbackService.createFeedback(req.user.id, req.body);
    return res.status(201).json({ message: "Feedback submitted", data: created });
  } catch (error) {
    return next(error);
  }
}

async function getFeedbackForTeacher(req, res, next) {
  try {
    const teacher = await Teacher.findById(req.params.id).select("user_id");
    if (!teacher) {
      throw new ApiError(404, "Teacher not found", "TEACHER_NOT_FOUND");
    }

    if (req.user.role === "TEACHER" && String(req.user.id) !== String(teacher.user_id)) {
      throw new ApiError(403, "Teachers can only view their own feedback", "FORBIDDEN");
    }
    if (!["ADMIN", "TEACHER"].includes(req.user.role)) {
      throw new ApiError(403, "Access denied", "FORBIDDEN");
    }

    const data = await feedbackService.getFeedbackForTeacher(req.params.id, req.query);
    return res.json({ data });
  } catch (error) {
    return next(error);
  }
}

async function getFeedbackForStudent(req, res, next) {
  try {
    if (req.user.role !== "ADMIN" && String(req.user.id) !== String(req.params.id)) {
      throw new ApiError(403, "Access denied", "FORBIDDEN");
    }
    const data = await feedbackService.getFeedbackForStudent(req.params.id, req.query);
    return res.json({ data });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createFeedback,
  getFeedbackForTeacher,
  getFeedbackForStudent,
};
