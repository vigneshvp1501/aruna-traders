import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthService } from '../services/auth.service';
import { env } from '../config/env';
import { catchAsync } from '../utils/catchAsync';
import { ConflictError, AuthenticationError, NotFoundError } from '../errors';

export class AuthController {
  constructor(private authService: AuthService) {}

  private setRefreshTokenCookie(res: Response, token: string) {
    res.cookie('refreshToken', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.register(
        req.body,
        req.ip,
        req.headers['user-agent'],
        undefined
      );
      res.status(201).json(ApiResponse.success(user, 'User registered successfully', (req as any).requestId));
    } catch (error: any) {
      if (error.message.includes('already registered')) {
        throw new ConflictError(error.message);
      }
      throw error;
    }
  });

  login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { identifier, password } = req.body;
      const { user, accessToken, refreshToken } = await this.authService.login(
        identifier,
        password,
        req.ip,
        req.headers['user-agent']
      );

      this.setRefreshTokenCookie(res, refreshToken);
      res.json(ApiResponse.success({ user, accessToken }, 'Login successful', (req as any).requestId));
    } catch (error: any) {
      if (error.message.includes('Invalid credentials') || error.message.includes('locked')) {
        throw new AuthenticationError(error.message);
      }
      throw error;
    }
  });

  googleLogin = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { credential } = req.body;
      const { user, accessToken, refreshToken } = await this.authService.googleLogin(
        credential,
        req.ip,
        req.headers['user-agent']
      );

      this.setRefreshTokenCookie(res, refreshToken);
      res.json(ApiResponse.success({ user, accessToken }, 'Google Login successful', (req as any).requestId));
    } catch (error: any) {
      throw new AuthenticationError(error.message);
    }
  });

  sendOtp = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;
    try {
      const result = await this.authService.sendOtp(email);
      res.json(ApiResponse.success(null, result.message, (req as any).requestId));
    } catch (error: any) {
      if (error.message.includes('No account found')) {
        throw new NotFoundError(error.message);
      }
      throw error;
    }
  });

  verifyOtp = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, code } = req.body;
      const { user, accessToken, refreshToken } = await this.authService.verifyOtp(
        email,
        code,
        req.ip,
        req.headers['user-agent']
      );

      this.setRefreshTokenCookie(res, refreshToken);
      res.json(ApiResponse.success({ user, accessToken }, 'OTP Login successful', (req as any).requestId));
    } catch (error: any) {
      if (error.message.includes('Invalid OTP') || error.message.includes('expired') || error.message.includes('locked')) {
        throw new AuthenticationError(error.message);
      }
      throw error;
    }
  });

  logout = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
      const userId = (req as any).user?.id || 'unknown';
      await this.authService.logout(refreshToken, userId, req.ip, req.headers['user-agent']);
    }
    res.clearCookie('refreshToken');
    res.json(ApiResponse.success(null, 'Logout successful', (req as any).requestId));
  });

  refresh = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const currentRefreshToken = req.cookies?.refreshToken;
    if (!currentRefreshToken) {
      throw new AuthenticationError('No refresh token provided');
    }

    try {
      const { accessToken, refreshToken } = await this.authService.refresh(currentRefreshToken);
      
      this.setRefreshTokenCookie(res, refreshToken);
      res.json(ApiResponse.success({ accessToken }, 'Token refreshed', (req as any).requestId));
    } catch (error: any) {
      res.clearCookie('refreshToken');
      throw new AuthenticationError('Invalid or expired refresh token');
    }
  });

  me = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id;
    if (!userId) throw new AuthenticationError('Unauthorized');

    const user = await this.authService.me(userId);
    if (!user) throw new NotFoundError('User not found');

    res.json(ApiResponse.success({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status
    }, 'User retrieved', (req as any).requestId));
  });
}
