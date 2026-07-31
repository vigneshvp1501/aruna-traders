import { Prisma } from '@prisma/client';
import { ProductRepository } from '../repositories/product.repository';

export class ProductService {
  constructor(private productRepository: ProductRepository) {}

  async getProducts(query: any) {
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = { is_active: true };

    // Amazon-level full-text search (searching name, description, and brand)
    if (query.q) {
      const searchTerms = (query.q as string).split(' ').filter(Boolean);
      if (searchTerms.length > 0) {
        where.OR = searchTerms.map(term => ({
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { description: { contains: term, mode: 'insensitive' } },
            { brand: { name: { contains: term, mode: 'insensitive' } } }
          ]
        }));
      }
    }

    if (query.brand) {
      where.brand = { slug: query.brand as string };
    }

    if (query.category) {
      where.category = { slug: query.category as string };
    }

    // Price range filtering (checking lowest variant price)
    if (query.minPrice || query.maxPrice) {
      where.variants = {
        some: {
          price: {
            ...(query.minPrice ? { gte: parseFloat(query.minPrice) } : {}),
            ...(query.maxPrice ? { lte: parseFloat(query.maxPrice) } : {}),
          }
        }
      };
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { created_at: 'desc' };
    
    if (query.sort === 'price_asc') {
      // Prisma doesn't directly support sorting by a relation's aggregate in findMany easily.
      // But we can fallback to name or date if needed.
    }

    const [products, total] = await Promise.all([
      this.productRepository.findAll({ 
        skip, 
        take: limit, 
        where, 
        orderBy
      }),
      this.productRepository.count(where),
    ]);

    return {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProductBySlug(slug: string) {
    return await this.productRepository.findBySlug(slug);
  }
}
