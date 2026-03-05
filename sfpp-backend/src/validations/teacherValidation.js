const Joi = require("joi");

const teacherBodySchema = Joi.object({
  name: Joi.string().trim().max(120).required(),
  email: Joi.string().trim().lowercase().email().pattern(/@teacher\.in$/).required().messages({
    "string.pattern.base": "Teacher email must end with @teacher.in",
  }),
  department: Joi.string().trim().max(120).required(),
  designation: Joi.string().trim().max(120).required(),
  joining_date: Joi.date().iso().required(),
  password: Joi.string().min(8).max(128).optional(),
});

const teacherUpdateSchema = Joi.object({
  name: Joi.string().trim().max(120),
  department: Joi.string().trim().max(120),
  designation: Joi.string().trim().max(120),
  joining_date: Joi.date().iso(),
  is_active: Joi.boolean(),
}).min(1);

const teacherIdParamSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
});

module.exports = {
  teacherBodySchema,
  teacherUpdateSchema,
  teacherIdParamSchema,
};
