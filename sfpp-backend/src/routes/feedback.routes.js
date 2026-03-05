const express = require("express");
const rateLimit = require("express-rate-limit");
const feedbackController = require("../controllers/feedbackController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validate");
const {
  createFeedbackSchema,
  feedbackListQuerySchema,
  feedbackIdParamSchema,
} = require("../validations/feedbackValidation");

const router = express.Router();

const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: { code: "TOO_MANY_REQUESTS", message: "Too many feedback requests" } },
});

router.post(
  "/",
  authMiddleware,
  roleMiddleware(["STUDENT"]),
  feedbackLimiter,
  validate(createFeedbackSchema),
  feedbackController.createFeedback
);

router.get(
  "/teacher/:id",
  authMiddleware,
  validate(feedbackIdParamSchema, "params"),
  validate(feedbackListQuerySchema, "query"),
  feedbackController.getFeedbackForTeacher
);

router.get(
  "/student/:id",
  authMiddleware,
  validate(feedbackIdParamSchema, "params"),
  validate(feedbackListQuerySchema, "query"),
  feedbackController.getFeedbackForStudent
);

module.exports = router;
