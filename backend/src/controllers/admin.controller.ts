import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/ApiResponse';
import { AdminService } from '../services/admin.service';
import { catchAsync } from '../utils/catchAsync';

export class AdminController {
  constructor(private adminService: AdminService) {}
  
  getDashboardStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const stats = await this.adminService.getDashboardStats();
    res.json(ApiResponse.success(stats, 'Dashboard stats retrieved', (req as any).requestId));
  });

  getUsers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const users = await this.adminService.getUsers();
    res.json(ApiResponse.success(users, 'Users retrieved', (req as any).requestId));
  });
}
