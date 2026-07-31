import { prisma } from '../config/prisma';

export class WishlistService {
  async getWishlist(userId: string) {
    const wishlist = await prisma.wishlist.upsert({
      where: { user_id: userId },
      update: {},
      create: { user_id: userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: true,
                  },
                },
              },
            },
          },
        },
      },
    });
    return wishlist;
  }

  async addItem(userId: string, productVariantId: string) {
    const wishlist = await prisma.wishlist.upsert({
      where: { user_id: userId },
      update: {},
      create: { user_id: userId },
    });

    try {
      await prisma.wishlistItem.create({
        data: {
          wishlist_id: wishlist.id,
          product_variant_id: productVariantId,
        },
      });
    } catch (error: any) {
      // Ignore if already exists (P2002 Unique constraint failed)
      if (error.code !== 'P2002') {
        throw error;
      }
    }

    return this.getWishlist(userId);
  }

  async removeItem(userId: string, productVariantId: string) {
    const wishlist = await prisma.wishlist.findUnique({
      where: { user_id: userId },
    });

    if (!wishlist) return null;

    await prisma.wishlistItem.deleteMany({
      where: {
        wishlist_id: wishlist.id,
        product_variant_id: productVariantId,
      },
    });

    return this.getWishlist(userId);
  }

  async clearWishlist(userId: string) {
    const wishlist = await prisma.wishlist.findUnique({
      where: { user_id: userId },
    });

    if (!wishlist) return null;

    await prisma.wishlistItem.deleteMany({
      where: {
        wishlist_id: wishlist.id,
      },
    });

    return this.getWishlist(userId);
  }
}
