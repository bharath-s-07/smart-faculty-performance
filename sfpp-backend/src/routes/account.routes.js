const express = require("express");
const accountController = require("../controllers/accountController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const validate = require("../middlewares/validate");
const {
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
} = require("../validations/accountValidation");

const router = express.Router();

// Admin-only user lifecycle management.
router.post(
  "/users",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(createUserSchema),
  accountController.createUser
);

router.get("/users", authMiddleware, roleMiddleware(["ADMIN"]), accountController.listUsers);

router.patch(
  "/users/:id",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(userIdParamSchema, "params"),
  validate(updateUserSchema),
  accountController.updateUser
);

router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  validate(userIdParamSchema, "params"),
  accountController.deleteUser
);

module.exports = router;
