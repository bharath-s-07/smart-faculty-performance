const { User } = require("../models");
const ApiError = require("../utils/ApiError");

async function getDashboard(req, res, next) {
  try {
    return res.json({
      data: {
        message: "User dashboard",
        features: ["view-profile", "self-service", "notifications"],
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("-password_hash");
    if (!user) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }

    return res.json({
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboard,
  getProfile,
};
