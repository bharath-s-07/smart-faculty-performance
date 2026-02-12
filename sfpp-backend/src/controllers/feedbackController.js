const feedbackService = require("../services/feedbackService");
const ApiError = require("../utils/ApiError");

async function createFeedback(req, res, next) {
  try {
    const created = await feedbackService.createFeedback(req.user.id, req.body);
    return res.status(201).json({ message: "Feedback submitted", data: created });
  } catch (error) {
    return next(error);
  }
}

async function getFeedbackForFaculty(req, res, next) {
  try {
    const facultyId = req.params.id;

    if (req.user.role === "FACULTY" && String(req.user.id) !== String(facultyId)) {
      throw new ApiError(403, "Faculty can only view own feedback", "FORBIDDEN");
    }
    if (!["ADMIN", "FACULTY"].includes(req.user.role)) {
      throw new ApiError(403, "Forbidden", "FORBIDDEN");
    }

    const data = await feedbackService.getFeedbackForFaculty(facultyId, req.query);
    return res.json({ data });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createFeedback, getFeedbackForFaculty };
