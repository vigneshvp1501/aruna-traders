import { prisma } from '../config/prisma';

export class AdminService {
  async getDashboardStats() {
    const [totalUsers, totalProducts, activeOrdersCount, revenueResult] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count({
        where: {
          status: { in: ['PENDING_VERIFICATION', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'] }
        }
      }),
      prisma.order.aggregate({
        _sum: { total_amount: true },
        where: {
          status: { not: 'CANCELLED' }
        }
      })
    ]);

    return {
      totalUsers,
      totalProducts,
      activeOrders: activeOrdersCount,
      revenue: revenueResult._sum.total_amount ? Number(revenueResult._sum.total_amount) : 0
    };
  }

  async getUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        status: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' }
    });
  }
}
