const { StudentFeedback, User } = require("../models");
const ApiError = require("../utils/ApiError");

async function createFeedback(studentId, payload) {
  if (new Date(payload.period_start) > new Date(payload.period_end)) {
    throw new ApiError(400, "period_start must be before period_end", "INVALID_PERIOD");
  }

  const faculty = await User.findById(payload.faculty_id);
  if (!faculty || faculty.role !== "FACULTY") {
    throw new ApiError(404, "Faculty user not found", "FACULTY_NOT_FOUND");
  }

  const existing = await StudentFeedback.findOne({
    student_id: studentId,
    faculty_id: payload.faculty_id,
    course_name: payload.course_name,
    period_start: payload.period_start,
    period_end: payload.period_end,
  });
  if (existing) {
    throw new ApiError(409, "Feedback already submitted for this period/course", "DUPLICATE_FEEDBACK");
  }

  return StudentFeedback.create({
    ...payload,
    student_id: studentId,
  });
}

async function getFeedbackForFaculty(facultyId, filters) {
  const page = Number(filters.page || 1);
  const limit = Number(filters.limit || 10);
  const offset = (page - 1) * limit;

  const where = { faculty_id: facultyId };
  if (filters.period_start && filters.period_end) {
    where.period_start = { $gte: new Date(filters.period_start) };
    where.period_end = { $lte: new Date(filters.period_end) };
  }

  const [items, count, aggregates] = await Promise.all([
    StudentFeedback.find(where).sort({ created_at: -1 }).skip(offset).limit(limit),
    StudentFeedback.countDocuments(where),
    StudentFeedback.aggregate([
      { $match: where },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          avg_rating: { $avg: "$rating" },
        },
      },
    ]),
  ]);

  const aggregate = aggregates[0] || { count: 0, avg_rating: 0 };

  return {
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
    summary: {
      count: Number(aggregate?.count || 0),
      avgRating: Number(aggregate?.avg_rating || 0),
    },
    items,
  };
}

module.exports = { createFeedback, getFeedbackForFaculty };
