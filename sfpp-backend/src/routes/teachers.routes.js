const express = require("express");
const teacherController = require("../controllers/teacherController");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const validate = require("../middlewares/validate");
const {
  teacherBodySchema,
  teacherUpdateSchema,
  teacherIdParamSchema,
} = require("../validations/teacherValidation");

const router = express.Router();

router.get("/", authMiddleware, teacherController.getTeachers);
router.get("/me", authMiddleware, teacherController.getCurrentTeacher);
router.get("/:id", authMiddleware, validate(teacherIdParamSchema, "params"), teacherController.getTeacher);
router.post("/", authMiddleware, adminMiddleware, validate(teacherBodySchema), teacherController.createTeacher);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  validate(teacherIdParamSchema, "params"),
  validate(teacherUpdateSchema),
  teacherController.updateTeacher
);

module.exports = router;
