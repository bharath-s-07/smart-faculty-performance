const ApiError = require("../utils/ApiError");

function validate(schema, property = "body") {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      return next(
        new ApiError(
          400,
          "Validation failed",
          "VALIDATION_ERROR",
          error.details.map((d) => d.message)
        )
      );
    }
    req[property] = value;
    return next();
  };
}

module.exports = validate;
