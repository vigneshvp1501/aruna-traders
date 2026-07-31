import { PrismaClient, OrderStatus, DeliveryMethod, PaymentStatus } from '@prisma/client';
import { getIo } from '../socket';
import { notificationService } from './notification.service';
import { AppError } from '../errors/AppError';

import { prisma } from '../config/prisma';

export class OrderService {
  async createOrder(userId: string, data: any) {
    const {
      customer_name,
      company_name,
      phone,
      email,
      gst_number,
      notes,
      delivery_method,
      items
    } = data;

    if (!items || items.length === 0) {
      throw new AppError('Order must contain at least one item', 400);
    }

    // Begin transaction for safety
    const order = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsData = [];
      const inventoryMovements = [];

      for (const item of items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.product_variant_id }
        });

        if (!variant) {
          throw new AppError(`One of the items in your cart is no longer available.`, 404);
        }

        if (variant.stock < item.quantity) {
          throw new AppError(`Sorry, one or more items in your cart do not have enough stock available.`, 400);
        }

        // Decrement stock
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stock: { decrement: item.quantity } }
        });

        const unitPrice = variant.price.toNumber();
        const totalPrice = unitPrice * item.quantity;
        totalAmount += totalPrice;

        orderItemsData.push({
          product_variant_id: variant.id,
          quantity: item.quantity,
          unit_price: unitPrice,
          total_price: totalPrice
        });

        inventoryMovements.push({
          product_variant_id: variant.id,
          type: 'OUT',
          quantity: -item.quantity,
          notes: 'Order placed'
        });

        // Trigger low stock notification if necessary
        if (variant.stock - item.quantity < 10) {
          try {
            await notificationService.notifyLowStock("Product", variant.sku, variant.stock - item.quantity);
            getIo().of('/admin').emit('low-stock', { sku: variant.sku, remaining: variant.stock - item.quantity });
          } catch (e) {
            console.warn('Failed to send low stock notification:', e);
          }
        }
      }

      // Create Order
      const newOrder = await tx.order.create({
        data: {
          user_id: userId,
          customer_name,
          company_name,
          phone,
          email,
          gst_number,
          notes,
          delivery_method: delivery_method as DeliveryMethod,
          status: 'PENDING_VERIFICATION',
          payment_status: 'PENDING',
          total_amount: totalAmount,
          items: {
            create: orderItemsData
          },
          status_history: {
            create: {
              new_status: 'PENDING_VERIFICATION',
              remarks: 'Order Placed',
              changed_by: userId
            }
          }
        },
        include: {
          items: {
            include: {
              variant: {
                include: { product: true }
              }
            }
          }
        }
      });

      // Insert Inventory Movements referencing the new Order ID
      for (const inv of inventoryMovements) {
        await tx.inventoryMovement.create({
          data: {
            ...inv,
            type: 'OUT',
            reference_id: newOrder.id
          }
        });
      }

      return newOrder;
    });

    // Real-time events (non-blocking)
    try {
      console.log(`Emitting new-order to admin namespace for order ${order.id}`);
      getIo().of('/admin').emit('new-order', order);
      getIo().of('/customer').to(`user_${userId}`).emit('new-order', order);
    } catch (e) {
      console.warn('Failed to emit new-order socket event:', e);
    }
    
    try {
      await notificationService.notifyNewOrder(order.id, order.customer_name, Number(order.total_amount));
    } catch (e) {
      console.warn('Failed to send new order notification:', e);
    }

    return order;
  }

  async updateOrderStatus(orderId: string, newStatus: OrderStatus, changedBy: string, remarks?: string) {
    const existingOrder = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existingOrder) throw new AppError('Order not found', 404);

    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: newStatus,
        status_history: {
          create: {
            previous_status: existingOrder.status,
            new_status: newStatus,
            changed_by: changedBy,
            remarks
          }
        }
      },
      include: {
        status_history: true
      }
    });

    getIo().of('/admin').emit('order-status-updated', { orderId, newStatus });
    getIo().of('/customer').to(`user_${existingOrder.user_id}`).emit('order-status-updated', { orderId, newStatus });
    
    await notificationService.notifyOrderStatusUpdated(orderId, newStatus);

    return order;
  }

  async getOrders(query: any) {
    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.user_id) where.user_id = query.user_id;

    return prisma.order.findMany({
      where,
      orderBy: { created_at: 'desc' },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: true }
                }
              }
            }
          }
        }
      }
    });
  }

  async getOrderById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: true }
                }
              }
            }
          }
        },
        status_history: {
          orderBy: { changed_at: 'asc' },
          include: {
            user: {
              select: { full_name: true, role: true }
            }
          }
        }
      }
    });
  }

  async deleteOrder(id: string) {
    return prisma.$transaction(async (tx) => {
      // Also delete inventory movements to reduce storage consumption
      await tx.inventoryMovement.deleteMany({
        where: { reference_id: id }
      });

      // Delete the order (this cascades to OrderItem and OrderStatusHistory)
      return tx.order.delete({
        where: { id },
      });
    });
  }
}
