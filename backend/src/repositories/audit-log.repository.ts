import { prisma } from '../config/prisma';

export class AuditLogRepository {
  async log(action: string, user_id?: string, ip_address?: string, browser?: string, device?: string) {
    return prisma.auditLog.create({
      data: {
        action,
        user_id,
        ip_address,
        browser,
        device,
      },
    });
  }
}
