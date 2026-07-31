import { BrandRepository } from '../repositories/brand.repository';

export class BrandService {
  constructor(private brandRepository: BrandRepository) {}

  async getBrands() {
    const brands = await this.brandRepository.findAll();
    return { data: brands };
  }

  async getBrandBySlug(slug: string) {
    return await this.brandRepository.findBySlug(slug);
  }
}
