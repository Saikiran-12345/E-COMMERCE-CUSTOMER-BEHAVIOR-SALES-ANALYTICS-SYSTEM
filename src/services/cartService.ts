import { storageService } from './storageService';
import type { CartActivity } from '../types';

export const cartService = {
  /**
   * Fetch all cart activities.
   */
  getActivities: (): CartActivity[] => {
    return storageService.get<CartActivity[]>(storageService.KEYS.CART_ACTIVITIES) || [];
  },

  /**
   * Add a new cart activity log.
   */
  addActivity: (activityData: Omit<CartActivity, 'activityId' | 'timestamp'>): CartActivity => {
    const activities = cartService.getActivities();
    
    const maxIdStr = activities.reduce((max, a) => {
      const num = parseInt(a.activityId.replace('act-', ''), 10);
      return isNaN(num) ? max : Math.max(max, num);
    }, 20);
    const newId = `act-${maxIdStr + 1}`;

    const newActivity: CartActivity = {
      ...activityData,
      activityId: newId,
      timestamp: new Date().toISOString(),
    };

    activities.unshift(newActivity); // Add to beginning of array for sorting by latest
    storageService.set(storageService.KEYS.CART_ACTIVITIES, activities);

    return newActivity;
  },

  /**
   * Calculate conversion and abandonment aggregates.
   */
  calculateMetrics: () => {
    const activities = cartService.getActivities();
    
    const views = activities.filter((a) => a.activityType === 'VIEW').length;
    const addCarts = activities.filter((a) => a.activityType === 'ADD_TO_CART').length;
    const abandons = activities.filter((a) => a.activityType === 'ABANDON').length;
    const purchases = activities.filter((a) => a.activityType === 'PURCHASE').length;

    const addToCartRate = views > 0 ? (addCarts / views) * 100 : 0;
    const abandonmentRate = addCarts > 0 ? (abandons / addCarts) * 100 : 0;
    const conversionRate = views > 0 ? (purchases / views) * 100 : 0;

    // Average Cart Value calculation: average of cartValue when product added to cart
    const addCartEvents = activities.filter(
      (a) => a.activityType === 'ADD_TO_CART' && a.cartValue > 0
    );
    const totalCartValue = addCartEvents.reduce((sum, a) => sum + a.cartValue, 0);
    const averageCartValue = addCartEvents.length > 0 ? totalCartValue / addCartEvents.length : 0;

    return {
      views,
      addCarts,
      abandons,
      purchases,
      addToCartRate,
      abandonmentRate,
      conversionRate,
      averageCartValue,
    };
  },
};
export default cartService;
