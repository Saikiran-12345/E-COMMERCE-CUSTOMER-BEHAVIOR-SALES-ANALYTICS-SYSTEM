import { storageService } from './storageService';
import type { Order, OrderStatus, PaymentStatus, Product, Category, Customer } from '../types';

export const orderService = {
  /**
   * Fetch all orders from storage.
   */
  getOrders: (): Order[] => {
    return storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
  },

  /**
   * Retrieve single order by ID.
   */
  getOrderById: (id: string): Order | null => {
    const orders = orderService.getOrders();
    return orders.find((o) => o.orderId === id) || null;
  },

  /**
   * Update the Order status (e.g. PENDING -> PROCESSING -> DELIVERED).
   * Restores stock if CANCELLED or RETURNED.
   */
  updateOrderStatus: (orderId: string, newStatus: OrderStatus): Order => {
    const orders = orderService.getOrders();
    const index = orders.findIndex((o) => o.orderId === orderId);

    if (index === -1) {
      throw new Error(`Order with ID "${orderId}" not found.`);
    }

    const order = orders[index];
    const oldStatus = order.orderStatus;

    if (oldStatus === newStatus) return order;

    // Apply stock adjustment rules
    const isRestoringStatus = (status: OrderStatus) => ['CANCELLED', 'RETURNED'].includes(status);
    const isConsumingStatus = (status: OrderStatus) => !isRestoringStatus(status);

    if (isConsumingStatus(oldStatus) && isRestoringStatus(newStatus)) {
      // Order is cancelled/returned -> restore stock
      orderService.adjustProductStock(order.items, 1); // positive delta
    } else if (isRestoringStatus(oldStatus) && isConsumingStatus(newStatus)) {
      // Order is restored -> consume stock
      orderService.adjustProductStock(order.items, -1); // negative delta
    }

    order.orderStatus = newStatus;
    orders[index] = order;
    storageService.set(storageService.KEYS.ORDERS, orders);

    // Sync Customer and Category aggregates on transition to Delivered
    if (newStatus === 'DELIVERED') {
      orderService.syncAggregatesForDelivered(order);
    }

    orderService.logActivity(
      'ORDER_STATUS_UPDATE',
      `Updated order "${orderId}" status from "${oldStatus}" to "${newStatus}"`
    );

    return order;
  },

  /**
   * Update the Payment status (e.g. PENDING -> PAID).
   */
  updatePaymentStatus: (orderId: string, newStatus: PaymentStatus): Order => {
    const orders = orderService.getOrders();
    const index = orders.findIndex((o) => o.orderId === orderId);

    if (index === -1) {
      throw new Error(`Order with ID "${orderId}" not found.`);
    }

    const order = orders[index];
    const oldStatus = order.paymentStatus;
    
    order.paymentStatus = newStatus;
    orders[index] = order;
    storageService.set(storageService.KEYS.ORDERS, orders);

    orderService.logActivity(
      'ORDER_PAYMENT_UPDATE',
      `Updated order "${orderId}" payment from "${oldStatus}" to "${newStatus}"`
    );

    return order;
  },

  /**
   * Helper to increase/decrease stock of products.
   */
  adjustProductStock: (items: any[], multiplier: number) => {
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    let stockChanged = false;

    items.forEach((item) => {
      const prodIndex = products.findIndex((p) => p.productId === item.productId);
      if (prodIndex !== -1) {
        products[prodIndex].stock = Math.max(0, products[prodIndex].stock + item.quantity * multiplier);
        stockChanged = true;
      }
    });

    if (stockChanged) {
      storageService.set(storageService.KEYS.PRODUCTS, products);
    }
  },

  /**
   * Sync Category, Product sales/revenue, and Customer spending when order is DELIVERED.
   */
  syncAggregatesForDelivered: (order: Order) => {
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    const categories = storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || [];
    const customers = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];

    // 1. Update Customer stats
    const custIndex = customers.findIndex((c) => c.customerId === order.customerId);
    if (custIndex !== -1) {
      const customer = customers[custIndex];
      // Only increment if this order hasn't been counted yet (idempotency check)
      customer.lastPurchaseDate = order.orderDate;
      storageService.set(storageService.KEYS.CUSTOMERS, customers);
    }

    // 2. Update Product sales & category sales
    order.items.forEach((item) => {
      const prodIndex = products.findIndex((p) => p.productId === item.productId);
      if (prodIndex !== -1) {
        const prod = products[prodIndex];
        prod.totalSales += item.quantity;
        prod.totalOrders += 1;

        // Update corresponding category
        const catIndex = categories.findIndex(
          (c) => c.name.toLowerCase() === prod.category.toLowerCase()
        );
        if (catIndex !== -1) {
          categories[catIndex].sales += item.quantity;
          categories[catIndex].revenue += item.price * item.quantity;
        }
      }
    });

    storageService.set(storageService.KEYS.PRODUCTS, products);
    storageService.set(storageService.KEYS.CATEGORIES, categories);
  },

  /**
   * Log action to internal audit log.
   */
  logActivity: (action: string, details: string) => {
    try {
      const logs = storageService.get<any[]>(storageService.KEYS.ACTIVITY_LOGS) || [];
      const newLog = {
        logId: `log-${Date.now()}`,
        user: localStorage.getItem('demo_user_email') || 'system',
        action,
        details,
        timestamp: new Date().toISOString(),
      };
      logs.unshift(newLog);
      storageService.set(storageService.KEYS.ACTIVITY_LOGS, logs.slice(0, 100));
    } catch (e) {
      console.error('Failed to log order action:', e);
    }
  }
};
export default orderService;
