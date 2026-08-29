import { storageService } from './storageService';
import type { Category, Product } from '../types';

export const categoryService = {
  /**
   * Fetch all categories.
   */
  getCategories: (): Category[] => {
    return storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || [];
  },

  /**
   * Find a category by ID.
   */
  getCategoryById: (id: string): Category | null => {
    const categories = categoryService.getCategories();
    return categories.find((c) => c.categoryId === id) || null;
  },

  /**
   * Add a new category.
   */
  addCategory: (categoryData: Omit<Category, 'categoryId' | 'productCount' | 'sales' | 'revenue'>): Category => {
    const categories = categoryService.getCategories();
    
    // Generate simple ID
    const maxIdStr = categories.reduce((max, c) => {
      const num = parseInt(c.categoryId.replace('cat-', ''), 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 5);
    const newId = `cat-${maxIdStr + 1}`;

    const newCategory: Category = {
      ...categoryData,
      categoryId: newId,
      productCount: 0,
      sales: 0,
      revenue: 0,
    };

    categories.push(newCategory);
    storageService.set(storageService.KEYS.CATEGORIES, categories);
    
    categoryService.logActivity('CATEGORY_CREATE', `Created category "${newCategory.name}"`);

    return newCategory;
  },

  /**
   * Update category fields.
   */
  updateCategory: (updatedCategory: Category): Category => {
    const categories = categoryService.getCategories();
    const index = categories.findIndex((c) => c.categoryId === updatedCategory.categoryId);

    if (index === -1) {
      throw new Error(`Category with ID "${updatedCategory.categoryId}" not found.`);
    }

    const oldCategory = categories[index];
    categories[index] = updatedCategory;
    storageService.set(storageService.KEYS.CATEGORIES, categories);

    // If name changed, we need to update category field of all products belonging to it
    if (oldCategory.name !== updatedCategory.name) {
      const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
      const updatedProducts = products.map((p) => {
        if (p.category.toLowerCase() === oldCategory.name.toLowerCase()) {
          return { ...p, category: updatedCategory.name };
        }
        return p;
      });
      storageService.set(storageService.KEYS.PRODUCTS, updatedProducts);
    }

    categoryService.logActivity('CATEGORY_UPDATE', `Updated category "${updatedCategory.name}"`);

    return updatedCategory;
  },

  /**
   * Delete a category. Blocks deletion if products belong to it.
   */
  deleteCategory: (id: string): { success: boolean; message: string } => {
    const categories = categoryService.getCategories();
    const index = categories.findIndex((c) => c.categoryId === id);

    if (index === -1) {
      return { success: false, message: 'Category not found.' };
    }

    const categoryToDelete = categories[index];

    // Check for products belonging to this category
    const products = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    const productCount = products.filter(
      (p) => p.category.toLowerCase() === categoryToDelete.name.toLowerCase()
    ).length;

    if (productCount > 0) {
      return {
        success: false,
        message: `Cannot delete category "${categoryToDelete.name}" because it contains ${productCount} product(s). Delete or reassign the products first.`,
      };
    }

    categories.splice(index, 1);
    storageService.set(storageService.KEYS.CATEGORIES, categories);

    categoryService.logActivity('CATEGORY_DELETE', `Deleted category "${categoryToDelete.name}"`);

    return { success: true, message: 'Category deleted successfully.' };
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
      console.error('Failed to log category action:', e);
    }
  }
};
export default categoryService;
