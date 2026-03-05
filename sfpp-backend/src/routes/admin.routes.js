const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const adminController = require("../controllers/adminController");
const validate = require("../middlewares/validate");
const Joi = require("joi");

const router = express.Router();

const userIdParamSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
});

router.use(authMiddleware, adminMiddleware);

router.get("/dashboard", adminController.getDashboard);
router.get("/users", adminController.listUsers);
router.delete("/users/:id", validate(userIdParamSchema, "params"), adminController.deleteUser);

module.exports = router;
