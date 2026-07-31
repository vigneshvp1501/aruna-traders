import { Router, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { ApiResponse } from '../utils/ApiResponse';
import { catchAsync } from '../utils/catchAsync';
import { env } from '../config/env';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json(ApiResponse.success({ status: 'up' }, 'Service is healthy'));
});

router.get('/live', (req, res) => {
  res.status(200).json(ApiResponse.success({ status: 'up' }, 'Service is live'));
});

router.get(
  '/ready',
  catchAsync(async (req: Request, res: Response) => {
    // Check Database connection
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json(ApiResponse.success({ status: 'ready' }, 'Service is ready to accept traffic'));
  })
);

router.get('/version', (req, res) => {
  res.status(200).json(
    ApiResponse.success(
      {
        version: process.env.npm_package_version || '1.0.0',
        node: process.version,
        env: env.NODE_ENV,
        commit: process.env.GIT_COMMIT_HASH || 'unknown',
      },
      'Application version information'
    )
  );
});

export default router;
