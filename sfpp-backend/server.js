require("dotenv").config();
const app = require("./src/app");
const db = require("./src/models");
const logger = require("./src/config/logger");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await db.connectDatabase();
    const server = app.listen(PORT, () => {
      logger.info(`SFPP backend running at http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      logger.info(`${signal} received, shutting down...`);
      await db.disconnectDatabase();
      server.close(() => process.exit(0));
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    logger.error({
      message: "Startup failed",
      errorMessage: error.message,
      errorName: error.name,
      stack: error.stack,
      original: error.original || null,
    });
    process.exit(1);
  }
}

start();
