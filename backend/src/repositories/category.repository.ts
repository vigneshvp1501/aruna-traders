import { prisma } from '../config/prisma';

export class CategoryRepository {
  async findAll() {
    return await prisma.category.findMany({
      include: {
        children: true,
      },
    });
  }

  async findBySlug(slug: string) {
    return await prisma.category.findUnique({
      where: { slug },
      include: {
        children: true,
        parent: true,
      },
    });
  }
}
