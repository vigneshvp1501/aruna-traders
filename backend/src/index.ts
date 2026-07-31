import { env } from './config/env'; // Must be first to validate env
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { logger } from './utils/logger';
import { requestLogger } from './middleware/requestLogger.middleware';
import { errorHandler } from './middleware/error.middleware';
import { AppError } from './errors/AppError';
import routes from './routes';
import { initializeSocket } from './socket';

const app = express();
const server = http.createServer(app);

// Security Middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1500, // limit each IP to 1500 requests per windowMs
});
app.use('/api', limiter);

// Request Logging (must be before body parsing/routes)
app.use(requestLogger);

// Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(env.COOKIE_SECRET));

// Static Files (Uploads)
import path from 'path';
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/v1', routes);

// Handle 404 routes
app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404, 'NOT_FOUND'));
});

// Global Error Handler
app.use(errorHandler);

// Initialize Socket.io
initializeSocket(server);

const serverInstance = server.listen(env.PORT, () => {
  logger.info(`Server is running on port ${env.PORT}`);
});

// Graceful Shutdown Handlers
import { prisma } from './config/prisma';

const shutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  
  serverInstance.close(() => {
    logger.info('HTTP server closed.');
  });

  try {
    await prisma.$disconnect();
    logger.info('Prisma disconnected successfully.');
    process.exit(0);
  } catch (err) {
    logger.error('Error during Prisma disconnect', { err });
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...', { message: err.message, stack: err.stack });
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (err: Error) => {
  logger.error('UNHANDLED REJECTION! Shutting down...', { message: err.message, stack: err.stack });
  shutdown('unhandledRejection');
});
