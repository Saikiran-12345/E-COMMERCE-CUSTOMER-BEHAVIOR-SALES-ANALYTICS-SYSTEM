// Seed Data Imports — Original
import initialCategories from '../data/categories.json';
import initialProducts from '../data/products.json';
import initialCustomers from '../data/customers.json';
import initialOrders from '../data/orders.json';
import initialCartActivities from '../data/cart_activities.json';
import initialNotifications from '../data/notifications.json';
import initialActivityLogs from '../data/activity_logs.json';
import initialSettings from '../data/settings.json';

// Seed Data Imports — New Modules
import initialSuppliers from '../data/suppliers.json';
import initialCampaigns from '../data/campaigns.json';
import initialCoupons from '../data/coupons.json';
import initialReturns from '../data/returns.json';
import initialCRMNotes from '../data/crm_notes.json';
import initialCRMTasks from '../data/crm_tasks.json';
import initialStockMovements from '../data/stock_movements.json';
import initialPurchaseOrders from '../data/purchase_orders.json';
import initialGeoRegions from '../data/geo_regions.json';
import initialAnomalies from '../data/anomalies.json';

const STORAGE_KEYS = {
  // --- Original Keys ---
  CATEGORIES: 'demo_categories',
  PRODUCTS: 'demo_products',
  CUSTOMERS: 'demo_customers',
  ORDERS: 'demo_orders',
  CART_ACTIVITIES: 'demo_cart_activities',
  NOTIFICATIONS: 'demo_notifications',
  ACTIVITY_LOGS: 'demo_activity_logs',
  SETTINGS: 'demo_settings',

  // --- New Module Keys ---
  SUPPLIERS: 'demo_suppliers',
  PURCHASE_ORDERS: 'demo_purchase_orders',
  CAMPAIGNS: 'demo_campaigns',
  COUPONS: 'demo_coupons',
  COUPON_USAGES: 'demo_coupon_usages',
  RETURNS: 'demo_returns',
  CRM_NOTES: 'demo_crm_notes',
  CRM_TASKS: 'demo_crm_tasks',
  STOCK_MOVEMENTS: 'demo_stock_movements',
  GEO_REGIONS: 'demo_geo_regions',
  ANOMALIES: 'demo_anomalies',
  SEARCH_LOGS: 'demo_search_logs',
  BULK_OPERATIONS: 'demo_bulk_operations',
  PRODUCT_VARIANTS: 'demo_product_variants',
};

const seedAll = () => {
  const sets: [string, unknown][] = [
    [STORAGE_KEYS.CATEGORIES, initialCategories],
    [STORAGE_KEYS.PRODUCTS, initialProducts],
    [STORAGE_KEYS.CUSTOMERS, initialCustomers],
    [STORAGE_KEYS.ORDERS, initialOrders],
    [STORAGE_KEYS.CART_ACTIVITIES, initialCartActivities],
    [STORAGE_KEYS.NOTIFICATIONS, initialNotifications],
    [STORAGE_KEYS.ACTIVITY_LOGS, initialActivityLogs],
    [STORAGE_KEYS.SETTINGS, initialSettings],
    [STORAGE_KEYS.SUPPLIERS, initialSuppliers],
    [STORAGE_KEYS.CAMPAIGNS, initialCampaigns],
    [STORAGE_KEYS.COUPONS, initialCoupons],
    [STORAGE_KEYS.RETURNS, initialReturns],
    [STORAGE_KEYS.CRM_NOTES, initialCRMNotes],
    [STORAGE_KEYS.CRM_TASKS, initialCRMTasks],
    [STORAGE_KEYS.STOCK_MOVEMENTS, initialStockMovements],
    [STORAGE_KEYS.PURCHASE_ORDERS, initialPurchaseOrders],
    [STORAGE_KEYS.GEO_REGIONS, initialGeoRegions],
    [STORAGE_KEYS.ANOMALIES, initialAnomalies],
  ];
  sets.forEach(([key, value]) => {
    localStorage.setItem(key, JSON.stringify(value));
  });
};

export const storageService = {
  /**
   * Initialize LocalStorage with seed JSON data if keys do not already exist.
   */
  initialize: () => {
    try {
      const allKeys = Object.values(STORAGE_KEYS);
      // Only seed if any key is missing
      const anyMissing = allKeys.some(k => !localStorage.getItem(k));
      if (anyMissing) {
        // Original keys — seed individually to not overwrite existing data
        const original: [string, unknown][] = [
          [STORAGE_KEYS.CATEGORIES, initialCategories],
          [STORAGE_KEYS.PRODUCTS, initialProducts],
          [STORAGE_KEYS.CUSTOMERS, initialCustomers],
          [STORAGE_KEYS.ORDERS, initialOrders],
          [STORAGE_KEYS.CART_ACTIVITIES, initialCartActivities],
          [STORAGE_KEYS.NOTIFICATIONS, initialNotifications],
          [STORAGE_KEYS.ACTIVITY_LOGS, initialActivityLogs],
          [STORAGE_KEYS.SETTINGS, initialSettings],
          [STORAGE_KEYS.SUPPLIERS, initialSuppliers],
          [STORAGE_KEYS.CAMPAIGNS, initialCampaigns],
          [STORAGE_KEYS.COUPONS, initialCoupons],
          [STORAGE_KEYS.RETURNS, initialReturns],
          [STORAGE_KEYS.CRM_NOTES, initialCRMNotes],
          [STORAGE_KEYS.CRM_TASKS, initialCRMTasks],
          [STORAGE_KEYS.STOCK_MOVEMENTS, initialStockMovements],
          [STORAGE_KEYS.PURCHASE_ORDERS, initialPurchaseOrders],
          [STORAGE_KEYS.GEO_REGIONS, initialGeoRegions],
          [STORAGE_KEYS.ANOMALIES, initialAnomalies],
        ];
        original.forEach(([key, value]) => {
          if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify(value));
          }
        });
        // New keys that always start empty
        const emptyNew: string[] = [
          STORAGE_KEYS.COUPON_USAGES,
          STORAGE_KEYS.SEARCH_LOGS,
          STORAGE_KEYS.BULK_OPERATIONS,
          STORAGE_KEYS.PRODUCT_VARIANTS,
        ];
        emptyNew.forEach(key => {
          if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify([]));
          }
        });
      }
    } catch (error) {
      console.error('Failed to initialize localStorage:', error);
    }
  },

  /**
   * Get an item from localStorage by key, typed.
   */
  get: <T>(key: string): T | null => {
    try {
      const data = localStorage.getItem(key);
      return data ? (JSON.parse(data) as T) : null;
    } catch (error) {
      console.error(`Error reading key "${key}" from localStorage:`, error);
      return null;
    }
  },

  /**
   * Set an item in localStorage.
   */
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting key "${key}" in localStorage:`, error);
    }
  },

  /**
   * Remove an item from localStorage.
   */
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing key "${key}" from localStorage:`, error);
    }
  },

  /**
   * Clear all app-specific localStorage keys.
   */
  clear: (): void => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
      localStorage.removeItem('demo_is_logged_in');
      localStorage.removeItem('demo_user_email');
      localStorage.removeItem('demo_dark_mode');
    } catch (error) {
      console.error('Error clearing app storage:', error);
    }
  },

  /**
   * Reset ALL localStorage keys back to original seed data.
   */
  reset: (): void => {
    try {
      seedAll();
      // Clear derived/empty stores
      [STORAGE_KEYS.COUPON_USAGES, STORAGE_KEYS.SEARCH_LOGS, STORAGE_KEYS.BULK_OPERATIONS, STORAGE_KEYS.PRODUCT_VARIANTS].forEach(k => {
        localStorage.setItem(k, JSON.stringify([]));
      });
    } catch (error) {
      console.error('Error resetting database to seed data:', error);
    }
  },

  /**
   * Log an audit event to the activity log.
   */
  logActivity: (action: string, details: string, entityType?: string, entityId?: string): void => {
    try {
      const logs = storageService.get<Array<{
        logId: string; user: string; action: string; details: string;
        timestamp: string; entityType?: string; entityId?: string;
      }>>(STORAGE_KEYS.ACTIVITY_LOGS) || [];

      logs.unshift({
        logId: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        user: 'admin@example.com',
        action,
        details,
        timestamp: new Date().toISOString(),
        entityType,
        entityId,
      });

      // Keep only last 500 entries
      if (logs.length > 500) logs.splice(500);
      storageService.set(STORAGE_KEYS.ACTIVITY_LOGS, logs);
    } catch (e) {
      // Silently fail — audit log should never break the main operation
    }
  },

  /**
   * Generate a unique ID with an optional prefix.
   */
  generateId: (prefix = 'id'): string => {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  },

  // Export storage keys configuration
  KEYS: STORAGE_KEYS,
};

// Auto-run initialization on import
storageService.initialize();
