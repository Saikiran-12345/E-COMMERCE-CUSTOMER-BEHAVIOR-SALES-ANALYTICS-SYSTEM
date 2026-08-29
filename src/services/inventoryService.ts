import { storageService } from './storageService';
import type { Product, StockMovement, InventoryItem, ABCClass } from '../types';

export const inventoryService = {
  // STOCK MOVEMENTS LOGGING
  getStockMovements: (productId?: string): StockMovement[] => {
    const movements = storageService.get<StockMovement[]>(storageService.KEYS.STOCK_MOVEMENTS) || [];
    if (productId) {
      return movements.filter(m => m.productId === productId).sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    }
    return movements.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  logStockMovement: (
    productId: string,
    type: StockMovement['type'],
    quantity: number,
    reason: string
  ): void => {
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    const prodIdx = products.findIndex(p => p.productId === productId);
    if (prodIdx === -1) return;

    const prevStock = products[prodIdx].stock;
    const newStock = prevStock + quantity;
    products[prodIdx].stock = Math.max(0, newStock);
    
    storageService.set(storageService.KEYS.PRODUCTS, products);

    const movements = storageService.get<StockMovement[]>(storageService.KEYS.STOCK_MOVEMENTS) || [];
    const newMovement: StockMovement = {
      movementId: storageService.generateId('mov'),
      productId,
      productName: products[prodIdx].name,
      type,
      quantity,
      previousStock: prevStock,
      newStock: Math.max(0, newStock),
      reason,
      createdBy: 'admin@example.com',
      timestamp: new Date().toISOString()
    };
    
    movements.unshift(newMovement);
    storageService.set(storageService.KEYS.STOCK_MOVEMENTS, movements);

    // Create Notification if stock falls below reorder point
    const reorderPoint = products[prodIdx].reorderPoint || 10;
    if (newStock <= reorderPoint) {
      const notifs = storageService.get<any[]>(storageService.KEYS.NOTIFICATIONS) || [];
      notifs.unshift({
        notificationId: storageService.generateId('notif'),
        type: 'LOW_STOCK',
        message: `Low Stock Alert: "${products[prodIdx].name}" is down to ${newStock} units (Reorder point: ${reorderPoint}).`,
        timestamp: new Date().toISOString(),
        isRead: false,
        entityId: productId
      });
      storageService.set(storageService.KEYS.NOTIFICATIONS, notifs);
    }

    storageService.logActivity('STOCK_MOVEMENT', `Stock adjustment for ${products[prodIdx].name} (${quantity > 0 ? '+' : ''}${quantity} units)`, 'product', productId);
  },

  // VALUATION
  getInventoryValuation: () => {
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    let totalCostVal = 0;
    let totalRetailVal = 0;
    let totalQty = 0;

    products.forEach(p => {
      totalCostVal += p.stock * p.cost;
      totalRetailVal += p.stock * p.price;
      totalQty += p.stock;
    });

    return {
      totalCostValue: totalCostVal,
      totalRetailValue: totalRetailVal,
      potentialProfit: totalRetailVal - totalCostVal,
      totalItems: totalQty,
      productCount: products.length
    };
  },

  // ABC ANALYSIS SEGMENTATION
  getABCAnalysis: (): InventoryItem[] => {
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    
    // Sort products by total sales revenue descending
    const itemsWithSales = products.map(p => {
      const revenue = p.totalSales * p.price;
      return { p, revenue };
    }).sort((a, b) => b.revenue - a.revenue);

    const totalRev = itemsWithSales.reduce((acc, curr) => acc + curr.revenue, 0) || 1;
    
    let cumRevenue = 0;
    return itemsWithSales.map((item) => {
      cumRevenue += item.revenue;
      const pct = (cumRevenue / totalRev) * 100;
      
      let abcClass: ABCClass = 'C';
      if (pct <= 80) abcClass = 'A';
      else if (pct <= 95) abcClass = 'B';

      // Avg daily sales calculation (simulated or simplified from total orders / 180 days)
      const avgDailySales = item.p.totalSales / 180;
      const daysOfSupply = avgDailySales > 0 ? Math.ceil(item.p.stock / avgDailySales) : 999;

      return {
        productId: item.p.productId,
        productName: item.p.name,
        category: item.p.category,
        currentStock: item.p.stock,
        reorderPoint: item.p.reorderPoint || 10,
        reorderQuantity: 50, // default bulk order size
        unitCost: item.p.cost,
        totalValue: item.p.stock * item.p.cost,
        abcClass,
        daysOfSupply,
        avgDailySales,
        lastRestockedDate: item.p.createdDate // fallback
      };
    });
  }
};

export default inventoryService;
