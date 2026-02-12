const ApiError = require("../utils/ApiError");

function roleMiddleware(roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Unauthorized", "AUTH_REQUIRED"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Forbidden", "FORBIDDEN"));
    }
    return next();
  };
}

module.exports = roleMiddleware;
