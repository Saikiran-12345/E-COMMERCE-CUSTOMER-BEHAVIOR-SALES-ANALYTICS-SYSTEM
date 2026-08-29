import { storageService } from './storageService';
import type { Product, Category } from '../types';

export const productService = {
  /**
   * Fetch all products from storage.
   */
  getProducts: (): Product[] => {
    return storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
  },

  /**
   * Find a single product by its unique ID.
   */
  getProductById: (id: string): Product | null => {
    const products = productService.getProducts();
    return products.find((p) => p.productId === id) || null;
  },

  /**
   * Save a new product to storage and update Category counts.
   */
  addProduct: (productData: Omit<Product, 'productId' | 'totalSales' | 'totalOrders' | 'createdDate'>): Product => {
    const products = productService.getProducts();
    
    // Generate simple incremental ID
    const maxIdStr = products.reduce((max, p) => {
      const num = parseInt(p.productId.replace('prod-', ''), 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 100);
    const newId = `prod-${maxIdStr + 1}`;

    const newProduct: Product = {
      ...productData,
      productId: newId,
      totalSales: 0,
      totalOrders: 0,
      createdDate: new Date().toISOString().split('T')[0],
    };

    products.push(newProduct);
    storageService.set(storageService.KEYS.PRODUCTS, products);

    // Sync categories
    productService.syncCategoryCount(productData.category, 1);
    productService.logActivity('PRODUCT_CREATE', `Created product "${newProduct.name}" under ${newProduct.category}`);

    return newProduct;
  },

  /**
   * Update an existing product's fields.
   */
  updateProduct: (updatedProduct: Product): Product => {
    const products = productService.getProducts();
    const index = products.findIndex((p) => p.productId === updatedProduct.productId);
    
    if (index === -1) {
      throw new Error(`Product with ID "${updatedProduct.productId}" not found.`);
    }

    const oldProduct = products[index];
    products[index] = updatedProduct;
    storageService.set(storageService.KEYS.PRODUCTS, products);

    // If category has changed, update both old and new counts
    if (oldProduct.category !== updatedProduct.category) {
      productService.syncCategoryCount(oldProduct.category, -1);
      productService.syncCategoryCount(updatedProduct.category, 1);
    }

    productService.logActivity('PRODUCT_UPDATE', `Updated product "${updatedProduct.name}" details.`);

    return updatedProduct;
  },

  /**
   * Delete a product by its ID.
   */
  deleteProduct: (id: string): boolean => {
    const products = productService.getProducts();
    const index = products.findIndex((p) => p.productId === id);
    
    if (index === -1) return false;

    const productToDelete = products[index];
    products.splice(index, 1);
    storageService.set(storageService.KEYS.PRODUCTS, products);

    // Decrement category count
    productService.syncCategoryCount(productToDelete.category, -1);
    productService.logActivity('PRODUCT_DELETE', `Deleted product "${productToDelete.name}".`);

    return true;
  },

  /**
   * Private helper to modify product counts in categories.
   */
  syncCategoryCount: (categoryName: string, delta: number) => {
    const categories = storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || [];
    const catIndex = categories.findIndex(
      (c) => c.name.toLowerCase() === categoryName.toLowerCase()
    );
    
    if (catIndex !== -1) {
      categories[catIndex].productCount = Math.max(0, categories[catIndex].productCount + delta);
      storageService.set(storageService.KEYS.CATEGORIES, categories);
    }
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
      storageService.set(storageService.KEYS.ACTIVITY_LOGS, logs.slice(0, 100)); // Cap logs at 100
    } catch (e) {
      console.error('Failed to log product action:', e);
    }
  }
};
export default productService;
