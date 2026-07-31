import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  async findByPhone(phone: string) {
    return prisma.user.findUnique({ where: { phone } });
  }

  async findByGoogleId(google_id: string) {
    return prisma.user.findUnique({ where: { google_id } });
  }

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  }

  async incrementFailedAttempts(id: string, lockUntil?: Date) {
    return prisma.user.update({
      where: { id },
      data: {
        failed_attempts: { increment: 1 },
        ...(lockUntil && { lock_until: lockUntil }),
      },
    });
  }

  async resetFailedAttempts(id: string) {
    return prisma.user.update({
      where: { id },
      data: { failed_attempts: 0, lock_until: null },
    });
  }

  async updateLastLogin(id: string) {
    return prisma.user.update({
      where: { id },
      data: { last_login: new Date() },
    });
  }
}
