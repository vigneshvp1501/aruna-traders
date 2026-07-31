import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env';
import { UserRepository } from '../repositories/user.repository';
import { SessionRepository } from '../repositories/session.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { Prisma } from '@prisma/client';

export class AuthService {
  constructor(
    private userRepo: UserRepository,
    private sessionRepo: SessionRepository,
    private auditRepo: AuditLogRepository
  ) {}

  private generateTokens(user: { id: string; role: string }) {
    const accessToken = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = crypto.randomBytes(40).toString('hex');
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    
    return { accessToken, refreshToken, refreshTokenHash };
  }

  async register(data: any, ipAddress?: string, browser?: string, device?: string) {
    const existingEmail = await this.userRepo.findByEmail(data.email);
    if (existingEmail) throw new Error('Email already registered');

    const existingPhone = data.phone ? await this.userRepo.findByPhone(data.phone) : null;
    if (existingPhone) throw new Error('Phone number already registered');

    const password_hash = await bcrypt.hash(data.password, 12);

    const user = await this.userRepo.create({
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      company_name: data.companyName,
      gst_number: data.gstNumber,
      password_hash,
    } as Prisma.UserCreateInput);

    await this.auditRepo.log('REGISTER', user.id, ipAddress, browser, device);
    
    // In production, trigger a real email provider here (e.g., SES, SendGrid).
    // For now, email_verified is false by default in the database schema.

    return { id: user.id, email: user.email, role: user.role };
  }

  async login(identifier: string, password: string, ipAddress?: string, browser?: string, device?: string) {
    const user = await this.userRepo.findByEmail(identifier) || await this.userRepo.findByPhone(identifier);
    if (!user) {
      await this.auditRepo.log('FAILED_LOGIN', undefined, ipAddress, browser, device);
      throw new Error('Invalid credentials');
    }

    if (user.status === 'locked' || (user.lock_until && user.lock_until > new Date())) {
      throw new Error('Account temporarily locked due to multiple failed attempts. Try again later.');
    }

    const isValidPassword = user.password_hash ? await bcrypt.compare(password, user.password_hash) : false;

    if (!isValidPassword) {
      await this.userRepo.incrementFailedAttempts(user.id, user.failed_attempts >= 4 ? new Date(Date.now() + 15 * 60 * 1000) : undefined);
      await this.auditRepo.log('FAILED_LOGIN', user.id, ipAddress, browser, device);
      throw new Error('Invalid credentials');
    }

    // Success
    await this.userRepo.resetFailedAttempts(user.id);
    await this.userRepo.updateLastLogin(user.id);
    await this.auditRepo.log('LOGIN', user.id, ipAddress, browser, device);

    const { accessToken, refreshToken, refreshTokenHash } = this.generateTokens(user);

    await this.sessionRepo.create({
      refresh_token_hash: refreshTokenHash,
      user_id: user.id,
      device,
      browser,
      ip_address: ipAddress,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return { user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role }, accessToken, refreshToken };
  }

  async googleLogin(credential: string, ipAddress?: string, browser?: string, device?: string) {
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);
    
    // We will verify the credential using google-auth-library
    // The payload contains email, name, sub (Google ID)
    const ticket = await client.verifyIdToken({
        idToken: credential,
        // audience: env.GOOGLE_CLIENT_ID, // Specify the CLIENT_ID of the app that accesses the backend if needed
    });
    const payload = ticket.getPayload();
    if (!payload) throw new Error('Invalid Google credential');
    
    const { email, sub: google_id, name } = payload;
    
    if (!email) throw new Error('Email is required from Google login');
    
    let user = await this.userRepo.findByEmail(email);
    
    if (user) {
      // Link Google ID if not linked
      if (!user.google_id) {
        const { prisma } = require('../config/prisma');
        user = await prisma.user.update({
          where: { email },
          data: { google_id }
        });
      }
    } else {
      // Create new user
      const { prisma } = require('../config/prisma');
      user = await prisma.user.create({
        data: {
          email,
          full_name: name || 'Google User',
          google_id,
          email_verified: true, // Google verifies emails
        }
      });
    }
    
    if (user!.status === 'locked' || (user!.lock_until && user!.lock_until > new Date())) {
      throw new Error('Account temporarily locked. Try again later.');
    }

    await this.userRepo.resetFailedAttempts(user!.id);
    await this.userRepo.updateLastLogin(user!.id);
    await this.auditRepo.log('GOOGLE_LOGIN', user!.id, ipAddress, browser, device);

    const { accessToken, refreshToken, refreshTokenHash } = this.generateTokens({ id: user!.id, role: user!.role });

    await this.sessionRepo.create({
      refresh_token_hash: refreshTokenHash,
      user_id: user!.id,
      device,
      browser,
      ip_address: ipAddress,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return { user: { id: user!.id, full_name: user!.full_name, email: user!.email, role: user!.role }, accessToken, refreshToken };
  }

  async sendOtp(email: string) {
    const { prisma } = require('../config/prisma');
    
    // Check if user exists (for login)
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new Error('No account found with this email');

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Invalidate existing OTPs for this email
    await prisma.otp.deleteMany({ where: { email, purpose: 'LOGIN' } });

    // Create new OTP (expires in 10 minutes)
    await prisma.otp.create({
      data: {
        email,
        code,
        purpose: 'LOGIN',
        expires_at: new Date(Date.now() + 10 * 60 * 1000)
      }
    });

    // In a real production app, integrate with an email provider like AWS SES or SendGrid here
    console.log(`\n\n[DEV OTP EMAIL SIMULATION] Sending OTP ${code} to ${email}\n\n`);

    return { message: 'OTP sent to email successfully' };
  }

  async verifyOtp(email: string, code: string, ipAddress?: string, browser?: string, device?: string) {
    const { prisma } = require('../config/prisma');
    const otpRecord = await prisma.otp.findFirst({
      where: { email, purpose: 'LOGIN' },
      orderBy: { created_at: 'desc' }
    });

    if (!otpRecord) throw new Error('No OTP requested or OTP expired');
    if (otpRecord.expires_at < new Date()) throw new Error('OTP has expired');
    if (otpRecord.code !== code) {
      await this.auditRepo.log('FAILED_OTP_LOGIN', undefined, ipAddress, browser, device);
      throw new Error('Invalid OTP');
    }

    // OTP is correct! Delete it so it can't be reused
    await prisma.otp.delete({ where: { id: otpRecord.id } });

    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new Error('User not found');
    
    if (user.status === 'locked' || (user.lock_until && user.lock_until > new Date())) {
      throw new Error('Account temporarily locked. Try again later.');
    }

    // Set email verified if not already
    if (!user.email_verified) {
      await prisma.user.update({
        where: { id: user.id },
        data: { email_verified: true }
      });
    }

    await this.userRepo.resetFailedAttempts(user.id);
    await this.userRepo.updateLastLogin(user.id);
    await this.auditRepo.log('OTP_LOGIN', user.id, ipAddress, browser, device);

    const { accessToken, refreshToken, refreshTokenHash } = this.generateTokens(user);

    await this.sessionRepo.create({
      refresh_token_hash: refreshTokenHash,
      user_id: user.id,
      device,
      browser,
      ip_address: ipAddress,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return { user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role }, accessToken, refreshToken };
  }

  async refresh(refreshToken: string) {
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const session = await this.sessionRepo.findByTokenHash(hash);

    if (!session || session.expires_at < new Date()) {
      if (session) await this.sessionRepo.delete(hash);
      throw new Error('Invalid or expired refresh token');
    }

    const user = (session as any).user;
    const tokens = this.generateTokens(user);

    // Rotate refresh token
    await this.sessionRepo.delete(hash);
    await this.sessionRepo.create({
      refresh_token_hash: tokens.refreshTokenHash,
      user_id: user.id,
      device: session.device || undefined,
      browser: session.browser || undefined,
      ip_address: session.ip_address || undefined,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken };
  }

  async logout(refreshToken: string, userId: string, ipAddress?: string, browser?: string, device?: string) {
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const session = await this.sessionRepo.findByTokenHash(hash);
    const actualUserId = session ? session.user_id : (userId === 'unknown' ? undefined : userId);
    await this.sessionRepo.delete(hash);
    await this.auditRepo.log('LOGOUT', actualUserId, ipAddress, browser, device);
  }

  async me(userId: string) {
    return this.userRepo.findById(userId);
  }
}
