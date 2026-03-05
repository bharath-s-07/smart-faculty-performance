const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");
const { User } = require("../models");

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return next(new ApiError(401, "Missing bearer token", "AUTH_REQUIRED"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const tokenUserId = decoded.userId || decoded.id;
    if (!tokenUserId) {
      return next(new ApiError(401, "Invalid token payload", "INVALID_TOKEN"));
    }

    const user = await User.findById(tokenUserId).select("role status must_change_password");
    if (!user || user.status !== "ACTIVE") {
      return next(new ApiError(401, "User inactive or not found", "INVALID_TOKEN"));
    }
    req.user = {
      id: String(tokenUserId),
      role: user.role,
      mustChangePassword: Boolean(user.must_change_password),
    };
    return next();
  } catch (error) {
    return next(new ApiError(401, "Invalid or expired token", "INVALID_TOKEN"));
  }
}

module.exports = authMiddleware;
