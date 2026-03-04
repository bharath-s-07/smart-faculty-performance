const Joi = require("joi");

const loginSchema = Joi.object({
  identifier: Joi.string().trim().min(3).required(),
  password: Joi.string().required(),
});

const firstLoginChangePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
});

module.exports = { loginSchema, firstLoginChangePasswordSchema };
