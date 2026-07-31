import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';
import { SessionRepository } from '../repositories/session.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { validateRequest } from '../middleware/validate.middleware';
import {
  RegisterRequestSchema,
  LoginRequestSchema,
  SendOtpRequestSchema,
  VerifyOtpRequestSchema
} from '../dto/auth/auth.request.dto';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// DI Wiring
const userRepo = new UserRepository();
const sessionRepo = new SessionRepository();
const auditRepo = new AuditLogRepository();
const authService = new AuthService(userRepo, sessionRepo, auditRepo);
const authController = new AuthController(authService);

router.post('/register', validateRequest({ body: RegisterRequestSchema }), authController.register);
router.post('/login', validateRequest({ body: LoginRequestSchema }), authController.login);
router.post('/google', authController.googleLogin);

// OTP Routes
router.post('/otp/send', validateRequest({ body: SendOtpRequestSchema }), authController.sendOtp);
router.post('/otp/verify', validateRequest({ body: VerifyOtpRequestSchema }), authController.verifyOtp);

router.post('/logout', authController.logout);
router.post('/refresh', authController.refresh);
router.get('/me', authenticate, authController.me);

export default router;
