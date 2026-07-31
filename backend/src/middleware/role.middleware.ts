import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/ApiResponse';

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Assuming req.user is set by auth middleware
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json(ApiResponse.error('Unauthorized'));
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json(ApiResponse.error('Forbidden: Insufficient permissions'));
    }

    next();
  };
};
