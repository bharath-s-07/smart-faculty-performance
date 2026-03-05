const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");
const userController = require("../controllers/userController");

const router = express.Router();

router.use(authMiddleware, userMiddleware);

router.get("/dashboard", userController.getDashboard);
router.get("/profile", userController.getProfile);

module.exports = router;
