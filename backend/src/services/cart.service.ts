import { prisma } from '../config/prisma';

export class CartService {
  async getCart(userId: string) {
    let cart = await prisma.cart.findUnique({
      where: { user_id: userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: {
                    images: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { user_id: userId },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: {
                    include: {
                      images: true
                    }
                  }
                }
              }
            }
          }
        }
      });
    }

    return cart;
  }

  async addToCart(userId: string, variantId: string, quantity: number) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId }
    });

    if (!variant) throw new Error('Product variant not found');

    const cart = await this.getCart(userId);

    const updatedItem = await prisma.cartItem.upsert({
      where: {
        cart_id_product_variant_id: {
          cart_id: cart.id,
          product_variant_id: variantId
        }
      },
      update: {
        quantity: { increment: quantity }
      },
      create: {
        cart_id: cart.id,
        product_variant_id: variantId,
        quantity: quantity
      }
    });

    if (updatedItem.quantity > variant.stock) {
      await prisma.cartItem.update({
        where: { id: updatedItem.id },
        data: { quantity: variant.stock }
      });
      throw new Error(`Insufficient stock. Only ${variant.stock} available.`);
    }

    return this.getCart(userId);
  }

  async updateQuantity(userId: string, variantId: string, quantity: number) {
    if (quantity <= 0) {
      return this.removeFromCart(userId, variantId);
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId }
    });

    if (!variant) throw new Error('Product variant not found');
    if (quantity > variant.stock) {
      throw new Error(`Insufficient stock. Only ${variant.stock} available.`);
    }

    const cart = await this.getCart(userId);

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cart_id_product_variant_id: {
          cart_id: cart.id,
          product_variant_id: variantId
        }
      }
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity }
      });
    }

    return this.getCart(userId);
  }

  async removeFromCart(userId: string, variantId: string) {
    const cart = await this.getCart(userId);

    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cart_id_product_variant_id: {
          cart_id: cart.id,
          product_variant_id: variantId
        }
      }
    });

    if (existingItem) {
      await prisma.cartItem.delete({
        where: { id: existingItem.id }
      });
    }

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.getCart(userId);
    await prisma.cartItem.deleteMany({
      where: { cart_id: cart.id }
    });
    return this.getCart(userId);
  }
}
