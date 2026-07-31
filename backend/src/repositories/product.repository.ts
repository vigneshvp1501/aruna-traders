import { prisma } from '../config/prisma';
import { Prisma } from '@prisma/client';

export class ProductRepository {
  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.ProductWhereInput;
    orderBy?: Prisma.ProductOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;
    return await prisma.product.findMany({
      skip,
      take,
      where,
      orderBy,
      include: {
        category: true,
        brand: true,
        variants: true,
        images: {
          orderBy: { sort_order: 'asc' },
        },
      },
    });
  }

  async count(where?: Prisma.ProductWhereInput) {
    return await prisma.product.count({ where });
  }

  async findBySlug(identifier: string) {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(identifier);

    return await prisma.product.findFirst({
      where: isUUID ? { id: identifier } : { slug: identifier },
      include: {
        category: true,
        brand: true,
        variants: true,
        images: {
          orderBy: { sort_order: 'asc' },
        },
      },
    });
  }
}
