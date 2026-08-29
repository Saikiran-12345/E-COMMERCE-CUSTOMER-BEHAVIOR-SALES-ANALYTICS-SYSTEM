import { storageService } from './storageService';
import type { Order, Product, Category, Customer, CartActivity } from '../types';

export const analyticsService = {
  /**
   * Get all relevant business KPIs.
   */
  getKPIs: () => {
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    const customers = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
    const activities = storageService.get<CartActivity[]>(storageService.KEYS.CART_ACTIVITIES) || [];

    // Filter out cancelled orders for revenue calculations
    const validOrders = orders.filter((o) => o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'RETURNED');
    
    // 1. Total Revenue
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    // 2. Total Orders
    const totalOrders = validOrders.length;

    // 3. Average Order Value (AOV)
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // 4. Repeat Customer Rate
    // Count how many customers have placed >= 2 valid orders
    const customerOrderCounts: { [customerId: string]: number } = {};
    validOrders.forEach((o) => {
      customerOrderCounts[o.customerId] = (customerOrderCounts[o.customerId] || 0) + 1;
    });
    const uniqueBuyers = Object.keys(customerOrderCounts).length;
    const repeatBuyers = Object.values(customerOrderCounts).filter((count) => count >= 2).length;
    const repeatCustomerRate = uniqueBuyers > 0 ? (repeatBuyers / uniqueBuyers) * 100 : 0;

    // 5. Cart activity rates
    const views = activities.filter((a) => a.activityType === 'VIEW').length;
    const addCarts = activities.filter((a) => a.activityType === 'ADD_TO_CART').length;
    const abandons = activities.filter((a) => a.activityType === 'ABANDON').length;
    const purchases = activities.filter((a) => a.activityType === 'PURCHASE').length;

    const conversionRate = views > 0 ? (purchases / views) * 100 : 0;
    const cartAbandonmentRate = addCarts > 0 ? (abandons / addCarts) * 100 : 0;

    return {
      totalRevenue,
      totalOrders,
      totalCustomers: customers.length,
      totalProducts: products.length,
      averageOrderValue,
      conversionRate,
      cartAbandonmentRate,
      repeatCustomerRate,
      uniqueBuyers
    };
  },

  /**
   * Get Revenue & Order counts grouped by Category.
   */
  getCategoryPerformance: (): { category: string; revenue: number; sales: number; productCount: number }[] => {
    const categories = storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || [];
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];

    return categories.map((cat) => {
      // Recalculate dynamically to be safe
      const catProducts = products.filter(
        (p) => p.category.toLowerCase() === cat.name.toLowerCase()
      );
      
      return {
        category: cat.name,
        revenue: cat.revenue,
        sales: cat.sales,
        productCount: catProducts.length
      };
    });
  },

  /**
   * Get top performing products by revenue/sales.
   */
  getTopProducts: (limit = 5): { name: string; category: string; sales: number; revenue: number; rating: number }[] => {
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    
    const performance = products.map((p) => ({
      name: p.name,
      category: p.category,
      sales: p.totalSales,
      revenue: p.totalSales * p.price,
      rating: p.rating
    }));

    // Sort by revenue descending
    return performance.sort((a, b) => b.revenue - a.revenue).slice(0, limit);
  },

  /**
   * Calculate customer segmentation metrics based on RFM rules.
   */
  getCustomerSegmentBreakdown: () => {
    const customers = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
    
    const segments = {
      NEW: 0,
      REGULAR: 0,
      LOYAL: 0,
      HIGH_VALUE: 0,
      INACTIVE: 0
    };

    customers.forEach((c) => {
      if (c.segment in segments) {
        segments[c.segment as keyof typeof segments] += 1;
      }
    });

    return Object.entries(segments).map(([name, count]) => ({
      name,
      value: count,
      percentage: customers.length > 0 ? (count / customers.length) * 100 : 0
    }));
  },

  /**
   * Get monthly sales trends over the last 8 months.
   */
  getSalesTrends: () => {
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
    const validOrders = orders.filter((o) => o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'RETURNED');

    // Group valid orders by Month
    const monthlyData: { [month: string]: { revenue: number; ordersCount: number } } = {
      '2026-01': { revenue: 0, ordersCount: 0 },
      '2026-02': { revenue: 0, ordersCount: 0 },
      '2026-03': { revenue: 0, ordersCount: 0 },
      '2026-04': { revenue: 0, ordersCount: 0 },
      '2026-05': { revenue: 0, ordersCount: 0 },
      '2026-06': { revenue: 0, ordersCount: 0 },
      '2026-07': { revenue: 0, ordersCount: 0 },
      '2026-08': { revenue: 0, ordersCount: 0 }
    };

    validOrders.forEach((order) => {
      // Slice YYYY-MM
      const month = order.orderDate.slice(0, 7);
      if (month in monthlyData) {
        monthlyData[month].revenue += order.totalAmount;
        monthlyData[month].ordersCount += 1;
      }
    });

    const monthsNameMap: { [key: string]: string } = {
      '2026-01': 'Jan',
      '2026-02': 'Feb',
      '2026-03': 'Mar',
      '2026-04': 'Apr',
      '2026-05': 'May',
      '2026-06': 'Jun',
      '2026-07': 'Jul',
      '2026-08': 'Aug'
    };

    return Object.entries(monthlyData).map(([key, data]) => ({
      month: monthsNameMap[key] || key,
      revenue: parseFloat(data.revenue.toFixed(2)),
      orders: data.ordersCount
    }));
  },

  /**
   * Calculate Customer segment based on simple Recency-Frequency-Monetary (RFM) rules.
   * Can be used as a TypeScript fallback for Python ML models.
   */
  calculateSegment: (totalSpending: number, orderFrequency: number, recencyDays: number): 'NEW' | 'REGULAR' | 'LOYAL' | 'HIGH_VALUE' | 'INACTIVE' => {
    if (recencyDays > 120) {
      return 'INACTIVE';
    }
    if (totalSpending >= 2000 && orderFrequency >= 8) {
      return 'HIGH_VALUE';
    }
    if (orderFrequency >= 5) {
      return 'LOYAL';
    }
    if (orderFrequency === 1 && recencyDays <= 30) {
      return 'NEW';
    }
    return 'REGULAR';
  }
};
export default analyticsService;
