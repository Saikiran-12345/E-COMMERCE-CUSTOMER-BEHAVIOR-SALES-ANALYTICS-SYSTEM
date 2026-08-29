import { storageService } from './storageService';
import { inventoryService } from './inventoryService';
import type { ReturnRequest, Order, Product } from '../types';

export const returnService = {
  getReturns: (): ReturnRequest[] => {
    return storageService.get<ReturnRequest[]>(storageService.KEYS.RETURNS) || [];
  },

  createReturn: (request: Omit<ReturnRequest, 'returnId' | 'status' | 'requestedAt'>): ReturnRequest => {
    const returns = returnService.getReturns();
    const newReturn: ReturnRequest = {
      ...request,
      returnId: storageService.generateId('ret'),
      status: 'REQUESTED',
      requestedAt: new Date().toISOString()
    };
    
    returns.unshift(newReturn);
    storageService.set(storageService.KEYS.RETURNS, returns);

    // Notify administrators
    const notifs = storageService.get<any[]>(storageService.KEYS.NOTIFICATIONS) || [];
    notifs.unshift({
      notificationId: storageService.generateId('notif'),
      type: 'RETURN_REQUEST',
      message: `Return Requested: Customer ${request.customerName} requested return for ${request.productName}.`,
      timestamp: new Date().toISOString(),
      isRead: false,
      entityId: newReturn.returnId
    });
    storageService.set(storageService.KEYS.NOTIFICATIONS, notifs);

    storageService.logActivity('CREATE_RETURN', `Initiated return request ${newReturn.returnId} for order ${request.orderId}`, 'order', request.orderId);
    return newReturn;
  },

  updateReturnStatus: (returnId: string, status: ReturnRequest['status'], processedBy = 'admin@example.com'): void => {
    const returns = returnService.getReturns();
    const updated = returns.map(ret => {
      if (ret.returnId === returnId) {
        const timestamp = new Date().toISOString();
        const base = { ...ret, status, processedBy };

        if (status === 'APPROVED') return { ...base, approvedAt: timestamp };
        if (status === 'RECEIVED') {
          // Increment stock back into product list upon receiving returned goods
          inventoryService.logStockMovement(ret.productId, 'RETURN', ret.quantity, `Returned from customer (Return: ${returnId})`);
          return { ...base, receivedAt: timestamp };
        }
        if (status === 'REFUNDED') {
          // Update corresponding Order refund status
          returnService.applyRefundToOrder(ret.orderId, ret.productId, ret.refundAmount);
          return { ...base, refundedAt: timestamp };
        }
        return base;
      }
      return ret;
    });

    storageService.set(storageService.KEYS.RETURNS, updated);
    storageService.logActivity('UPDATE_RETURN_STATUS', `Return ID ${returnId} status updated to ${status}`);
  },

  applyRefundToOrder: (orderId: string, productId: string, refundAmount: number) => {
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
    const updated = orders.map(ord => {
      if (ord.orderId === orderId) {
        // Adjust payment status and log details
        return {
          ...ord,
          paymentStatus: 'REFUNDED' as const,
          orderStatus: 'RETURNED' as const,
          notes: `${ord.notes || ''}\nRefunded $${refundAmount.toFixed(2)} for returned item ${productId} on ${new Date().toLocaleDateString()}`
        };
      }
      return ord;
    });
    storageService.set(storageService.KEYS.ORDERS, updated);
  },

  // ANALYTICS CALCULATIONS
  getReturnMetrics: () => {
    const returns = returnService.getReturns();
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];

    const totalRequests = returns.length;
    const refundedTotal = returns.filter(r => r.status === 'REFUNDED').reduce((acc, c) => acc + c.refundAmount, 0);
    const restockingFees = returns.reduce((acc, c) => acc + c.restockingFee, 0);

    // Group return counts by reasons
    const reasonsMap: Record<string, number> = {};
    returns.forEach(r => {
      reasonsMap[r.reason] = (reasonsMap[r.reason] || 0) + 1;
    });

    // Top products being returned
    const productReturnsMap: Record<string, { name: string; count: number }> = {};
    returns.forEach(r => {
      if (!productReturnsMap[r.productId]) {
        productReturnsMap[r.productId] = { name: r.productName, count: 0 };
      }
      productReturnsMap[r.productId].count += r.quantity;
    });

    const topReturnedProducts = Object.values(productReturnsMap)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Calculate return rate compared to total products sold
    const totalSold = products.reduce((acc, p) => acc + p.totalSales, 0) || 1;
    const totalReturned = returns.reduce((acc, r) => acc + r.quantity, 0);
    const overallReturnRate = (totalReturned / totalSold) * 100;

    return {
      totalRequests,
      refundedTotal,
      restockingFees,
      reasonsMap,
      topReturnedProducts,
      overallReturnRate
    };
  }
};

export default returnService;
