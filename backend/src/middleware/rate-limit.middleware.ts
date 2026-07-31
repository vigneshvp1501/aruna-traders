import rateLimit from 'express-rate-limit';
import { ApiResponse } from '../utils/ApiResponse';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 failed requests per `window`
  skipSuccessfulRequests: true,
  message: ApiResponse.error('Too many attempts. Please try again after 15 minutes.'),
  standardHeaders: true,
  legacyHeaders: false,
});

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window`
  message: ApiResponse.error('Too many requests, please try again later.'),
});
