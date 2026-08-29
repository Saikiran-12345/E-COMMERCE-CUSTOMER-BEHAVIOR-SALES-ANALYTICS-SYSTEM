import { storageService } from './storageService';
import type { Customer, Order, LTVRecord } from '../types';

export const ltvService = {
  getLTVAnalysis: (): LTVRecord[] => {
    const customers = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];

    // Group orders by customerId
    const customerOrdersMap: Record<string, Order[]> = {};
    orders.forEach(o => {
      if (!customerOrdersMap[o.customerId]) {
        customerOrdersMap[o.customerId] = [];
      }
      customerOrdersMap[o.customerId].push(o);
    });

    const ltvRecords: LTVRecord[] = customers.map(cust => {
      const custOrders = customerOrdersMap[cust.customerId] || [];
      const historicalLTV = cust.totalSpending;
      
      // Calculations for predictive LTV
      const orderCount = custOrders.length;
      const avgOrderValue = cust.averageOrderValue || 0;
      
      // Calculate Purchase Frequency (orders per month since registration)
      const regDate = new Date(cust.registrationDate);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - regDate.getTime());
      const monthsActive = Math.max(diffTime / (1000 * 60 * 60 * 24 * 30.4), 1); // min 1 month
      const purchaseFrequency = orderCount / monthsActive; // average orders per month
      
      // Average lifespan in months (assumed/simulated based on status)
      // VIPs/Loyals are assumed to have a longer active lifespan
      let estimatedLifespanMonths = 12;
      if (cust.segment === 'CHAMPION' || cust.segment === 'HIGH_VALUE') estimatedLifespanMonths = 36;
      else if (cust.segment === 'LOYAL') estimatedLifespanMonths = 24;
      else if (cust.segment === 'INACTIVE' || cust.segment === 'CHURNED') estimatedLifespanMonths = 6;

      // Predictive LTV Formula: AOV * Purchase Frequency * Lifespan
      const predictedLTV = avgOrderValue * purchaseFrequency * estimatedLifespanMonths;

      // Simulated Acquisition Cost based on registration source or default
      const acquisitionCost = cust.segment === 'CHAMPION' || cust.segment === 'HIGH_VALUE' ? 45.00 : 15.00;
      const roi = acquisitionCost > 0 ? ((predictedLTV - acquisitionCost) / acquisitionCost) * 100 : 0;

      return {
        customerId: cust.customerId,
        customerName: cust.name,
        segment: cust.segment,
        predictedLTV,
        historicalLTV,
        avgOrderValue,
        purchaseFrequency,
        estimatedLifespanMonths,
        acquisitionCost,
        roi
      };
    });

    return ltvRecords.sort((a, b) => b.predictedLTV - a.predictedLTV);
  },

  getLTVDistribution: () => {
    const ltvRecords = ltvService.getLTVAnalysis();
    
    // Group records into LTV bands (e.g. 0-100, 101-500, 501-1000, 1000+)
    const bands = [
      { name: '$0 - $100', count: 0 },
      { name: '$101 - $500', count: 0 },
      { name: '$501 - $1000', count: 0 },
      { name: '$1000+', count: 0 }
    ];

    ltvRecords.forEach(rec => {
      const val = rec.historicalLTV;
      if (val <= 100) bands[0].count++;
      else if (val <= 500) bands[1].count++;
      else if (val <= 1000) bands[2].count++;
      else bands[3].count++;
    });

    return bands;
  }
};

export default ltvService;
