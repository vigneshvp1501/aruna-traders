import { prisma } from '../config/prisma';

export interface NotificationProvider {
  notifyNewOrder(orderId: string, customerName: string, total: number): Promise<void>;
  notifyOrderStatusUpdated(orderId: string, newStatus: string): Promise<void>;
  notifyLowStock(productName: string, variantSku: string, currentStock: number): Promise<void>;
}

export class DBNotificationProvider implements NotificationProvider {
  async notifyNewOrder(orderId: string, customerName: string, total: number): Promise<void> {
    const msg = `Order ${orderId} received from ${customerName}. Total: ₹${total}`;
    console.log(`[NOTIFICATION: NEW ORDER] ${msg}`);
    await prisma.adminNotification.create({
      data: { type: 'NEW_ORDER', message: msg, link: `/admin/orders?highlight=${orderId}` }
    });
  }

  async notifyOrderStatusUpdated(orderId: string, newStatus: string): Promise<void> {
    const msg = `Order ${orderId} status changed to ${newStatus}`;
    console.log(`[NOTIFICATION: ORDER UPDATE] ${msg}`);
    await prisma.adminNotification.create({
      data: { type: 'ORDER_UPDATE', message: msg, link: `/admin/orders?highlight=${orderId}` }
    });
  }

  async notifyLowStock(productName: string, variantSku: string, currentStock: number): Promise<void> {
    const msg = `${productName} (${variantSku}) has low stock: ${currentStock} remaining!`;
    console.log(`[NOTIFICATION: LOW STOCK ALERT] ${msg}`);
    await prisma.adminNotification.create({
      data: { type: 'LOW_STOCK', message: msg, link: `/admin/inventory` }
    });
  }
}

// Export a singleton
export const notificationService = new DBNotificationProvider();
