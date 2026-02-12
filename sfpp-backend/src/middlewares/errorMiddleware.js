const ApiError = require("../utils/ApiError");
const logger = require("../config/logger");

function notFoundHandler(req, res, next) {
  next(new ApiError(404, "Route not found", "NOT_FOUND"));
}

function errorHandler(error, req, res, next) {
  let err = error;
  if (!(error instanceof ApiError)) {
    err = new ApiError(500, error.message || "Internal server error", "SERVER_ERROR");
  }

  logger.error({
    message: err.message,
    code: err.code,
    statusCode: err.statusCode,
    path: req.originalUrl,
    method: req.method,
  });

  res.status(err.statusCode).json({
    error: {
      code: err.code,
      message: err.message,
      details: err.details,
    },
  });
}

module.exports = { notFoundHandler, errorHandler };
