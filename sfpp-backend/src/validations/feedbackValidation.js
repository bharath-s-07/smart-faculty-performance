const Joi = require("joi");

const createFeedbackSchema = Joi.object({
  faculty_id: Joi.string().hex().length(24).required(),
  course_name: Joi.string().max(160).required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().allow("").optional(),
  period_start: Joi.date().iso().required(),
  period_end: Joi.date().iso().required(),
});

const feedbackQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  period_start: Joi.date().iso().optional(),
  period_end: Joi.date().iso().optional(),
});

module.exports = { createFeedbackSchema, feedbackQuerySchema };
