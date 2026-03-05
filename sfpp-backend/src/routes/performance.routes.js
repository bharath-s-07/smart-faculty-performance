const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validate");
const { feedbackIdParamSchema } = require("../validations/feedbackValidation");
const performanceController = require("../controllers/performanceController");

const router = express.Router();

router.get(
  "/teacher/:id",
  authMiddleware,
  validate(feedbackIdParamSchema, "params"),
  performanceController.getTeacherPerformance
);

module.exports = router;
