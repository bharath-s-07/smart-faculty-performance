const performanceService = require("../services/performanceService");
const { Teacher } = require("../models");
const ApiError = require("../utils/ApiError");

async function getTeacherPerformance(req, res, next) {
  try {
    if (req.user.role === "TEACHER") {
      const teacher = await Teacher.findOne({ user_id: req.user.id }).select("_id");
      if (!teacher) {
        throw new ApiError(404, "Teacher profile not found", "TEACHER_NOT_FOUND");
      }
      if (String(teacher._id) !== String(req.params.id)) {
        throw new ApiError(403, "Teachers can only view their own performance", "FORBIDDEN");
      }
    } else if (req.user.role !== "ADMIN") {
      throw new ApiError(403, "Access denied", "FORBIDDEN");
    }

    const data = await performanceService.getTeacherPerformance(req.params.id);
    return res.json({ data });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTeacherPerformance,
};
