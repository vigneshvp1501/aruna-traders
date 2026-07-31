import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ApiResponse } from '../utils/ApiResponse';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(ApiResponse.error('No token provided'));
    }

    const token = authHeader.split(' ')[1] as string;
    const decoded = jwt.verify(token, env.JWT_SECRET as string) as any as { id: string; role: string };
    
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json(ApiResponse.error('Invalid or expired token'));
  }
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json(ApiResponse.error('Unauthorized'));
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json(ApiResponse.error('Forbidden: insufficient permissions'));
    }

    next();
  };
};
