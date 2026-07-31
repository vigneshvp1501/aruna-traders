import { prisma } from '../config/prisma';

export class SessionRepository {
  async create(data: { refresh_token_hash: string; user_id: string; device?: string; browser?: string; ip_address?: string; expires_at: Date }) {
    return prisma.session.create({ data });
  }

  async findByTokenHash(refresh_token_hash: string) {
    return prisma.session.findUnique({ where: { refresh_token_hash }, include: { user: true } });
  }

  async delete(refresh_token_hash: string) {
    return prisma.session.delete({ where: { refresh_token_hash } });
  }
}
