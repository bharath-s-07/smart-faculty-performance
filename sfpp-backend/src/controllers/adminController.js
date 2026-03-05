const { User } = require("../models");
const ApiError = require("../utils/ApiError");

function toUserListItem(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.created_at,
  };
}

async function getDashboard(req, res, next) {
  try {
    const [totalUsers, totalAdmins, totalNormalUsers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "ADMIN" }),
      User.countDocuments({ role: { $in: ["TEACHER", "STUDENT"] } }),
    ]);

    return res.json({
      data: {
        message: "Admin dashboard",
        systemManagement: ["user-management", "access-control", "audit-monitoring"],
        metrics: {
          totalUsers,
          totalAdmins,
          totalNormalUsers,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ created_at: -1 }).select("-password_hash");
    return res.json({ data: users.map(toUserListItem) });
  } catch (error) {
    return next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user.id) {
      throw new ApiError(400, "Admin cannot delete own account", "SELF_DELETE_NOT_ALLOWED");
    }

    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }

    return res.json({
      message: "User deleted successfully",
      data: { deletedUserId: req.params.id },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboard,
  listUsers,
  deleteUser,
};
