const express = require("express");
const accountController = require("../controllers/accountController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validate");
const {
  createStaffSchema,
  updateStaffSchema,
  staffIdParamSchema,
} = require("../validations/accountValidation");

const router = express.Router();

// Admin-only staff lifecycle management.
router.post(
  "/staff",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(createStaffSchema),
  accountController.createStaff
);

router.get("/staff", authMiddleware, roleMiddleware(["ADMIN"]), accountController.listStaff);

router.patch(
  "/staff/:id",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(staffIdParamSchema, "params"),
  validate(updateStaffSchema),
  accountController.updateStaff
);

router.delete(
  "/staff/:id",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(staffIdParamSchema, "params"),
  accountController.deleteStaff
);

module.exports = router;
