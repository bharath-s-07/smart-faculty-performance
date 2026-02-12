const express = require("express");
const facultyController = require("../controllers/facultyController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validate");
const { updateFacultyProfileSchema } = require("../validations/facultyValidation");

const router = express.Router();

router.get("/profile", authMiddleware, roleMiddleware(["FACULTY"]), facultyController.getProfile);
router.put(
  "/profile",
  authMiddleware,
  roleMiddleware(["FACULTY"]),
  validate(updateFacultyProfileSchema),
  facultyController.updateProfile
);
router.get("/performance", authMiddleware, roleMiddleware(["FACULTY"]), facultyController.getPerformance);
router.get(
  "/performance/history",
  authMiddleware,
  roleMiddleware(["FACULTY"]),
  facultyController.getPerformanceHistory
);

module.exports = router;
