const ApiError = require("../utils/ApiError");

function adminMiddleware(req, res, next) {
  if (!req.user) {
    return next(new ApiError(401, "Unauthorized", "AUTH_REQUIRED"));
  }
  if (req.user.role !== "ADMIN") {
    return next(new ApiError(403, "Access denied", "FORBIDDEN"));
  }
  return next();
}

module.exports = adminMiddleware;
