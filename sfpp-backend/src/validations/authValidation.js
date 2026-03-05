const Joi = require("joi");

const REGISTER_ALLOWED_DOMAINS = ["teacher.in", "student.in"];

function registerDomainValidator(value, helpers) {
  const domain = value.split("@")[1]?.toLowerCase();
  if (!domain || !REGISTER_ALLOWED_DOMAINS.includes(domain)) {
    return helpers.error("any.invalid");
  }
  return value;
}

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).max(128).required(),
});

const registerSchema = Joi.object({
  name: Joi.string().trim().max(120).required(),
  email: Joi.string().trim().lowercase().email().custom(registerDomainValidator).required().messages({
    "any.invalid": "Email must end with @teacher.in or @student.in",
  }),
  password: Joi.string().min(8).max(128).required(),
});

const firstLoginChangePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
});

module.exports = { loginSchema, registerSchema, firstLoginChangePasswordSchema };
