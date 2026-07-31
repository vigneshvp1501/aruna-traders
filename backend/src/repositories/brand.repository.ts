import { prisma } from '../config/prisma';

export class BrandRepository {
  async findAll() {
    return await prisma.brand.findMany();
  }

  async findBySlug(slug: string) {
    return await prisma.brand.findUnique({
      where: { slug },
    });
  }
}
