const Joi = require("joi");

const createFeedbackSchema = Joi.object({
  teacher_id: Joi.string().hex().length(24).required(),
  semester: Joi.string().trim().max(32).required(),
  rating_teaching_clarity: Joi.number().integer().min(1).max(5).required(),
  rating_subject_knowledge: Joi.number().integer().min(1).max(5).required(),
  rating_communication_skills: Joi.number().integer().min(1).max(5).required(),
  rating_student_interaction: Joi.number().integer().min(1).max(5).required(),
  rating_punctuality: Joi.number().integer().min(1).max(5).required(),
  rating_overall_satisfaction: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(1200).allow("").optional(),
});

const feedbackListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

const feedbackIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

module.exports = { createFeedbackSchema, feedbackListQuerySchema, feedbackIdParamSchema };
