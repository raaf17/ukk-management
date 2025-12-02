require('dotenv').config();
const app = require('./app');
const logger = require('./utils/logger');
const db = require('./config/database');

const PORT = process.env.PORT || 5000;

// Test database connection
db.raw('SELECT 1')
  .then(() => {
    logger.info('Database connected successfully');
    
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`API Documentation: http://localhost:${PORT}/api/docs`);
    });
  })
  .catch((err) => {
    logger.error('Database connection failed:', err);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  db.destroy();
  process.exit(0);
});