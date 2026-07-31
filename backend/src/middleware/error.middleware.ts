import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { ApiResponse } from '../utils/ApiResponse';
import { AppError } from '../errors/AppError';
import { ValidationError } from '../errors/ValidationError';
import { ZodError } from 'zod';
import { env } from '../config/env';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = (req as any).requestId;

  // Log error (with stack trace in development or for non-operational errors)
  if (!(err instanceof AppError) || !err.isOperational || env.NODE_ENV !== 'production') {
    logger.error('Unhandled Error', { 
      message: err.message, 
      stack: err.stack, 
      requestId 
    });
  } else {
    logger.warn('Operational Error', { 
      message: err.message, 
      errorCode: err.errorCode, 
      requestId 
    });
  }

  // Handle raw Zod errors (if any bypass the validation middleware)
  if (err instanceof ZodError || err.name === 'ZodError') {
    const zodErr = err as any;
    const errorsList = zodErr.errors || zodErr.issues || [];
    const errors = errorsList.map((e: any) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json(ApiResponse.error('Validation error', 'VALIDATION_ERROR', errors, requestId));
  }

  // Handle custom AppErrors
  if (err instanceof AppError) {
    let data = null;
    if (err instanceof ValidationError) {
      data = err.errors;
    }
    return res.status(err.statusCode).json(
      ApiResponse.error(err.message, err.errorCode, data, requestId)
    );
  }

  // Handle JWT specific errors implicitly cast
  if (err.name === 'UnauthorizedError' || err.name === 'JsonWebTokenError') {
    return res.status(401).json(ApiResponse.error('Unauthorized', 'AUTHENTICATION_ERROR', null, requestId));
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(ApiResponse.error('Token expired', 'TOKEN_EXPIRED', null, requestId));
  }

  // Fallback for unexpected errors
  const statusCode = err.statusCode || 500;
  const message = env.NODE_ENV === 'production' && statusCode === 500 
    ? 'Internal Server Error' 
    : err.message || 'Internal Server Error';

  res.status(statusCode).json(ApiResponse.error(message, 'INTERNAL_SERVER_ERROR', null, requestId));
};
