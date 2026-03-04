const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");

function issueAccessToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );
}

async function loginUser(identifier, password) {
  const normalizedIdentifier = identifier.toLowerCase().trim();
  const user = await User.findOne({
    status: "ACTIVE",
    $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
  }).select("+password_hash");
  if (!user) {
    throw new ApiError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials", "INVALID_CREDENTIALS");
  }

  const accessToken = issueAccessToken(user);

  return {
    accessToken,
    mustChangePassword: Boolean(user.must_change_password),
    user: {
      id: String(user._id),
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      group: user.group,
    },
  };
}

async function firstLoginChangePassword(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+password_hash");
  if (!user) {
    throw new ApiError(404, "User not found", "USER_NOT_FOUND");
  }
  if (!["STAFF", "FACULTY", "STUDENT"].includes(user.role)) {
    throw new ApiError(403, "Only staff, faculty and students can use this endpoint", "FORBIDDEN");
  }
  if (!user.must_change_password) {
    throw new ApiError(400, "Password change is not required", "PASSWORD_CHANGE_NOT_REQUIRED");
  }

  const ok = await bcrypt.compare(currentPassword, user.password_hash);
  if (!ok) {
    throw new ApiError(401, "Current password is incorrect", "INVALID_CREDENTIALS");
  }
  if (currentPassword === newPassword) {
    throw new ApiError(400, "New password must be different from current password", "WEAK_PASSWORD");
  }

  user.password_hash = await bcrypt.hash(newPassword, 10);
  user.must_change_password = false;
  await user.save();

  return {
    accessToken: issueAccessToken(user),
    mustChangePassword: false,
    user: {
      id: String(user._id),
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      group: user.group,
    },
  };
}

module.exports = { loginUser, firstLoginChangePassword };
