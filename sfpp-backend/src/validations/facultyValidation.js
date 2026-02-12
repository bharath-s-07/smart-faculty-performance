const Joi = require("joi");

const updateFacultyProfileSchema = Joi.object({
  department: Joi.string().max(120).optional(),
  designation: Joi.string().max(120).optional(),
  joining_date: Joi.date().iso().optional(),
  qualifications: Joi.string().allow("").optional(),
});

module.exports = { updateFacultyProfileSchema };
