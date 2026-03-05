const Joi = require("joi");

const userRoleSchema = Joi.string().valid("ADMIN", "TEACHER", "STUDENT");
const userGroupSchema = Joi.string().valid("ARTS", "SCIENCE");

const createUserSchema = Joi.object({
  name: Joi.string().trim().max(120).required(),
  email: Joi.string().trim().lowercase().email().required(),
  role: userRoleSchema.required(),
  department: Joi.when("role", {
    is: "TEACHER",
    then: Joi.string().trim().min(1).max(120).required(),
    otherwise: Joi.string().trim().allow("", null).optional(),
  }),
  group: Joi.when("role", {
    is: "STUDENT",
    then: userGroupSchema.required(),
    otherwise: userGroupSchema.allow("", null).optional(),
  }),
  password: Joi.string().min(8).max(128).required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().max(120),
  email: Joi.string().trim().lowercase().email(),
  role: userRoleSchema,
  department: Joi.string().trim().allow("", null),
  group: userGroupSchema.allow("", null),
  password: Joi.string().min(8).max(128),
  status: Joi.string().valid("ACTIVE", "INACTIVE"),
}).min(1);

const userIdParamSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
};
