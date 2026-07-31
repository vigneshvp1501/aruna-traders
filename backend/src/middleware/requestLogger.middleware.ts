import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { logger } from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const requestId = crypto.randomUUID();
  const correlationId = (req.headers['x-correlation-id'] as string) || crypto.randomUUID();

  // Inject into request object for downstream use
  (req as any).requestId = requestId;
  (req as any).correlationId = correlationId;

  // Add to response headers
  res.setHeader('X-Request-Id', requestId);
  res.setHeader('X-Correlation-Id', correlationId);

  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const userId = (req as any).user?.id || 'unauthenticated';

    logger.info('API Request', {
      requestId,
      correlationId,
      userId,
      method: req.method,
      route: req.originalUrl,
      statusCode: res.statusCode,
      responseTimeMs: duration,
      ip: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent') || 'unknown',
    });
  });

  next();
};
