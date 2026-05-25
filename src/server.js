require('dotenv').config();

const app = require('./app');
const logger = require('./core/utils/logger');

const PORT = process.env.PORT || 3000;

/* ================= START SERVER ================= */
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
});

/* ================= HANDLE UNHANDLED ERRORS ================= */
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});