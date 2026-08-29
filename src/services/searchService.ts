import { storageService } from './storageService';
import type { Product, Customer, Order, SearchLog } from '../types';

export interface SearchResult {
  id: string;
  type: 'product' | 'customer' | 'order';
  title: string;
  subtitle: string;
  score: number; // Relevance score
  meta: Record<string, string>;
}

export const searchService = {
  getSearchLogs: (): SearchLog[] => {
    return storageService.get<SearchLog[]>(storageService.KEYS.SEARCH_LOGS) || [];
  },

  logSearchQuery: (query: string, resultsCount: number, sessionId = 'default-session'): void => {
    const logs = searchService.getSearchLogs();
    const newLog: SearchLog = {
      searchId: storageService.generateId('search'),
      query,
      resultsCount,
      timestamp: new Date().toISOString(),
      sessionId
    };
    logs.unshift(newLog);
    if (logs.length > 200) logs.splice(200); // capped
    storageService.set(storageService.KEYS.SEARCH_LOGS, logs);
  },

  logSearchClick: (searchId: string, entityId: string, entityType: SearchLog['clickedEntityType']): void => {
    const logs = searchService.getSearchLogs();
    const updated = logs.map(log => 
      log.searchId === searchId ? { ...log, clickedEntityId: entityId, clickedEntityType: entityType } : log
    );
    storageService.set(storageService.KEYS.SEARCH_LOGS, updated);
  },

  // EXECUTE INTEGRATED FUZZY SEARCH
  globalSearch: (query: string, searchId?: string): SearchResult[] => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return [];

    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    const customers = storageService.get<Customer[]>(storageService.KEYS.CUSTOMERS) || [];
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];

    const results: SearchResult[] = [];

    // 1. Search Products
    products.forEach(p => {
      let score = 0;
      if (p.name.toLowerCase() === cleanQuery) score += 100;
      else if (p.name.toLowerCase().includes(cleanQuery)) score += 50;
      else if (p.category.toLowerCase().includes(cleanQuery)) score += 20;
      else if (p.description?.toLowerCase().includes(cleanQuery)) score += 10;
      
      if (score > 0) {
        results.push({
          id: p.productId,
          type: 'product',
          title: p.name,
          subtitle: `In ${p.category} • $${p.price.toFixed(2)} (${p.stock} in stock)`,
          score,
          meta: { category: p.category, status: p.status }
        });
      }
    });

    // 2. Search Customers
    customers.forEach(c => {
      let score = 0;
      if (c.name.toLowerCase() === cleanQuery || c.email.toLowerCase() === cleanQuery) score += 100;
      else if (c.name.toLowerCase().includes(cleanQuery)) score += 50;
      else if (c.email.toLowerCase().includes(cleanQuery)) score += 40;
      else if (c.city?.toLowerCase().includes(cleanQuery)) score += 15;
      else if (c.segment.toLowerCase().includes(cleanQuery)) score += 10;

      if (score > 0) {
        results.push({
          id: c.customerId,
          type: 'customer',
          title: c.name,
          subtitle: `${c.email} • Tier: ${c.segment} • Spent: $${c.totalSpending.toFixed(2)}`,
          score,
          meta: { email: c.email, segment: c.segment }
        });
      }
    });

    // 3. Search Orders
    orders.forEach(o => {
      let score = 0;
      if (o.orderId.toLowerCase() === cleanQuery) score += 100;
      else if (o.orderId.toLowerCase().includes(cleanQuery)) score += 60;
      else if (o.customerName.toLowerCase().includes(cleanQuery)) score += 30;

      if (score > 0) {
        results.push({
          id: o.orderId,
          type: 'order',
          title: `Order ${o.orderId}`,
          subtitle: `Customer: ${o.customerName} • Total: $${o.totalAmount.toFixed(2)} • Status: ${o.orderStatus}`,
          score,
          meta: { customerId: o.customerId, orderStatus: o.orderStatus }
        });
      }
    });

    // Sort by relevance score descending
    const sortedResults = results.sort((a, b) => b.score - a.score);

    // Async log the search query inside storage to avoid blocking UI thread
    if (searchId) {
      searchService.logSearchQuery(query, sortedResults.length, searchId);
    }

    return sortedResults.slice(0, 15); // limit to top 15 matches
  }
};

export default searchService;
