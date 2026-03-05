const ApiError = require("../utils/ApiError");

function userMiddleware(req, res, next) {
  if (!req.user) {
    return next(new ApiError(401, "Unauthorized", "AUTH_REQUIRED"));
  }
  if (req.user.role !== "STUDENT") {
    return next(new ApiError(403, "Access denied", "FORBIDDEN"));
  }
  return next();
}

module.exports = userMiddleware;
