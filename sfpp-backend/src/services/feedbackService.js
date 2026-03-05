const { StudentFeedback, Teacher, User } = require("../models");
const ApiError = require("../utils/ApiError");
const { analyzeSentiment, sentimentCategory } = require("../utils/sentiment");

function averageRating(item) {
  const values = [
    item.rating_teaching_clarity,
    item.rating_subject_knowledge,
    item.rating_communication_skills,
    item.rating_student_interaction,
    item.rating_punctuality,
    item.rating_overall_satisfaction,
  ];
  return Number(
    (values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length).toFixed(2)
  );
}

function toFeedbackDto(item) {
  return {
    id: String(item._id),
    teacher_id: String(item.teacher_id?._id || item.teacher_id),
    teacher_name: item.teacher_name || item.teacher_id?.name || null,
    student_id: String(item.student_id?._id || item.student_id),
    student_email: item.student_email || item.student_id?.email || null,
    student_name: item.student_id?.name || null,
    semester: item.semester,
    rating_teaching_clarity: item.rating_teaching_clarity,
    rating_subject_knowledge: item.rating_subject_knowledge,
    rating_communication_skills: item.rating_communication_skills,
    rating_student_interaction: item.rating_student_interaction,
    rating_punctuality: item.rating_punctuality,
    rating_overall_satisfaction: item.rating_overall_satisfaction,
    average_rating: averageRating(item),
    comment: item.comment,
    sentiment_type: item.sentiment_type || "neutral",
    sentimentType: item.sentiment_type || "neutral",
    sentiment_score: item.sentiment_score,
    sentimentScore: item.sentiment_score,
    analysisDate: item.sentiment_analysis_date || null,
    sentiment_category: sentimentCategory(item.sentiment_score),
    created_at: item.created_at,
  };
}

async function createFeedback(studentId, payload) {
  const student = await User.findById(studentId).select("name email role status");
  if (!student || student.status !== "ACTIVE" || student.role !== "STUDENT") {
    throw new ApiError(403, "Only active students can submit feedback", "FORBIDDEN");
  }

  const teacher = await Teacher.findById(payload.teacher_id);
  if (!teacher || !teacher.is_active) {
    throw new ApiError(404, "Teacher not found", "TEACHER_NOT_FOUND");
  }

  const existing = await StudentFeedback.findOne({
    student_id: studentId,
    teacher_id: payload.teacher_id,
    semester: payload.semester,
  });
  if (existing) {
    throw new ApiError(
      409,
      "Feedback already submitted for this teacher in the same semester",
      "DUPLICATE_FEEDBACK"
    );
  }

  const sentiment = analyzeSentiment(payload.comment || "");
  const created = await StudentFeedback.create({
    student_id: studentId,
    student_email: student.email,
    teacher_id: payload.teacher_id,
    teacher_name: teacher.name,
    semester: payload.semester.trim(),
    rating_teaching_clarity: payload.rating_teaching_clarity,
    rating_subject_knowledge: payload.rating_subject_knowledge,
    rating_communication_skills: payload.rating_communication_skills,
    rating_student_interaction: payload.rating_student_interaction,
    rating_punctuality: payload.rating_punctuality,
    rating_overall_satisfaction: payload.rating_overall_satisfaction,
    comment: payload.comment || "",
    sentiment_type: sentiment.sentimentType,
    sentiment_score: sentiment.sentimentScore,
    sentiment_analysis_date: new Date(),
  });

  return toFeedbackDto(created);
}

async function getFeedbackForTeacher(teacherId, query) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    StudentFeedback.find({ teacher_id: teacherId })
      .populate("student_id", "name email")
      .populate("teacher_id", "name email")
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit),
    StudentFeedback.countDocuments({ teacher_id: teacherId }),
  ]);

  return {
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    items: rows.map(toFeedbackDto),
  };
}

async function getFeedbackForStudent(studentId, query) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    StudentFeedback.find({ student_id: studentId })
      .populate("teacher_id", "name email department designation")
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit),
    StudentFeedback.countDocuments({ student_id: studentId }),
  ]);

  return {
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    items: rows.map(toFeedbackDto),
  };
}

module.exports = {
  createFeedback,
  getFeedbackForTeacher,
  getFeedbackForStudent,
};
