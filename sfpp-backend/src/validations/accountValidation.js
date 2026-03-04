const Joi = require("joi");

const createStaffSchema = Joi.object({
  name: Joi.string().trim().max(120).required(),
  password: Joi.string().min(8).max(128).required(),
});

const updateStaffSchema = Joi.object({
  name: Joi.string().trim().max(120),
  password: Joi.string().min(8).max(128),
  status: Joi.string().valid("ACTIVE", "INACTIVE"),
}).min(1);

const staffIdParamSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
});

module.exports = {
  createStaffSchema,
  updateStaffSchema,
  staffIdParamSchema,
};
