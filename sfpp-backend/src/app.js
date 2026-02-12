const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const db = require("./models");
const logger = require("./config/logger");
const { errorHandler, notFoundHandler } = require("./middlewares/errorMiddleware");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const facultyRoutes = require("./routes/faculty.routes");
const feedbackRoutes = require("./routes/feedback.routes");

const app = express();

const commonLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  max: Number(process.env.RATE_LIMIT_MAX || 100),
});

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
  })
);
app.use(express.json());
app.use(commonLimiter);

app.get("/health", async (req, res, next) => {
  try {
    if (!db.isConnected()) {
      throw new Error("MongoDB is not connected");
    }
    return res.json({
      status: "ok",
      db: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error(`Health check failed: ${error.message}`);
    return next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api", userRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/feedback", feedbackRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
