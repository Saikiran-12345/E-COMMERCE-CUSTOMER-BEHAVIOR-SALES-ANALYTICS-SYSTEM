import { storageService } from './storageService';
import type { Customer, Order } from '../types';

export const customerService = {
  /**
   * Fetch all customers.
   */
  getCustomers: (): Customer[] => {
    return storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
  },

  /**
   * Find customer by ID.
   */
  getCustomerById: (id: string): Customer | null => {
    const customers = customerService.getCustomers();
    return customers.find((c) => c.customerId === id) || null;
  },

  /**
   * Retrieve order history for a specific customer.
   */
  getCustomerOrders: (customerId: string): Order[] => {
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
    return orders.filter((o) => o.customerId === customerId);
  },

  /**
   * Update customer profile or settings.
   */
  updateCustomer: (updatedCustomer: Customer): Customer => {
    const customers = customerService.getCustomers();
    const index = customers.findIndex((c) => c.customerId === updatedCustomer.customerId);

    if (index === -1) {
      throw new Error(`Customer with ID "${updatedCustomer.customerId}" not found.`);
    }

    customers[index] = updatedCustomer;
    storageService.set(storageService.KEYS.CUSTOMERS, customers);
    
    customerService.logActivity('CUSTOMER_UPDATE', `Updated profile of customer "${updatedCustomer.name}"`);

    return updatedCustomer;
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
      console.error('Failed to log customer action:', e);
    }
  }
};
export default customerService;
