import { z } from 'zod';

export const RegisterRequestSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').toLowerCase(),
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits').optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character')
    .refine((val) => val.trim() === val, 'Password cannot have leading or trailing spaces'),
  companyName: z.string().optional(),
  gstNumber: z.string().optional(),
});

export type RegisterRequestDto = z.infer<typeof RegisterRequestSchema>;

export const LoginRequestSchema = z.object({
  identifier: z.string().min(1, 'Email or Phone is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export type LoginRequestDto = z.infer<typeof LoginRequestSchema>;

export const SendOtpRequestSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
});

export type SendOtpRequestDto = z.infer<typeof SendOtpRequestSchema>;

export const VerifyOtpRequestSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
  code: z.string().length(6, 'OTP must be 6 characters'),
});

export type VerifyOtpRequestDto = z.infer<typeof VerifyOtpRequestSchema>;
