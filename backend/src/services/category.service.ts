import { CategoryRepository } from '../repositories/category.repository';

export class CategoryService {
  constructor(private categoryRepository: CategoryRepository) {}

  async getCategories() {
    const categories = await this.categoryRepository.findAll();
    return { data: categories };
  }

  async getCategoryBySlug(slug: string) {
    return await this.categoryRepository.findBySlug(slug);
  }
}
