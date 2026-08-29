import { storageService } from './storageService';
import type { Order, Customer, CohortData } from '../types';

export const cohortService = {
  generateCohortAnalysis: (): CohortData[] => {
    const customers = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];

    // Helper to get year-month string, e.g. "2024-01"
    const getYearMonth = (dateStr: string): string => {
      if (!dateStr) return 'Unknown';
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'Unknown';
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    // 1. Group customers by registration month (Cohort Group)
    const cohortsMap: Record<string, string[]> = {}; // "2024-01" -> [customerIds]
    customers.forEach(cust => {
      const month = getYearMonth(cust.registrationDate);
      if (month === 'Unknown') return;
      if (!cohortsMap[month]) cohortsMap[month] = [];
      cohortsMap[month].push(cust.customerId);
    });

    // Get sorted cohort months
    const cohortMonths = Object.keys(cohortsMap).sort();

    // Max retention period tracked (up to 12 months)
    const MAX_MONTHS = 12;

    const cohortData: CohortData[] = cohortMonths.map((cohortMonth) => {
      const customerIds = cohortsMap[cohortMonth];
      const cohortSize = customerIds.length;
      const customerIdsSet = new Set(customerIds);

      // Calculate order metrics for this cohort
      const cohortOrders = orders.filter(ord => customerIdsSet.has(ord.customerId));
      const totalSpend = cohortOrders.reduce((acc, o) => acc + o.totalAmount, 0);
      const avgOrderValue = cohortOrders.length > 0 ? totalSpend / cohortOrders.length : 0;
      const avgLTV = cohortSize > 0 ? totalSpend / cohortSize : 0;

      // Group orders of this cohort by how many months after registration they occurred
      const cohortBirthDate = new Date(`${cohortMonth}-01`);

      cohortOrders.forEach(ord => {
        const orderDate = new Date(ord.orderDate);
        const diffYears = orderDate.getFullYear() - cohortBirthDate.getFullYear();
        const diffMonths = orderDate.getMonth() - cohortBirthDate.getMonth() + (diffYears * 12);

        if (diffMonths >= 0 && diffMonths < MAX_MONTHS) {
          // Track unique customer purchase per month offset
          // We need to keep a list or set of customers active in each month offset
          // to calculate retention accurately.
        }
      });

      // To find unique active customers per offset, group cohort orders by customer & offset
      const activeCustomersPerOffset: Record<number, Set<string>> = {};
      for (let m = 0; m < MAX_MONTHS; m++) {
        activeCustomersPerOffset[m] = new Set<string>();
      }

      cohortOrders.forEach(ord => {
        const orderDate = new Date(ord.orderDate);
        const diffYears = orderDate.getFullYear() - cohortBirthDate.getFullYear();
        const diffMonths = orderDate.getMonth() - cohortBirthDate.getMonth() + (diffYears * 12);

        if (diffMonths >= 0 && diffMonths < MAX_MONTHS) {
          activeCustomersPerOffset[diffMonths].add(ord.customerId);
        }
      });

      // Fill retention percentages
      const retentionByMonth = Array(MAX_MONTHS).fill(0);
      retentionByMonth[0] = 100; // Month 0 is always 100%

      for (let m = 1; m < MAX_MONTHS; m++) {
        const activeCount = activeCustomersPerOffset[m].size;
        retentionByMonth[m] = cohortSize > 0 ? (activeCount / cohortSize) * 100 : 0;
      }

      return {
        cohortMonth,
        cohortSize,
        retentionByMonth,
        avgLTV,
        avgOrderValue
      };
    });

    return cohortData;
  }
};

export default cohortService;
