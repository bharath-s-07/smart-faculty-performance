const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");
const validate = require("../middlewares/validate");
const authMiddleware = require("../middlewares/authMiddleware");
const { loginSchema, firstLoginChangePasswordSchema } = require("../validations/authValidation");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: { code: "TOO_MANY_REQUESTS", message: "Too many login attempts" } },
});

router.post("/login", loginLimiter, validate(loginSchema), authController.login);
router.post(
  "/first-login/change-password",
  authMiddleware,
  validate(firstLoginChangePasswordSchema),
  authController.firstLoginChangePassword
);

module.exports = router;
