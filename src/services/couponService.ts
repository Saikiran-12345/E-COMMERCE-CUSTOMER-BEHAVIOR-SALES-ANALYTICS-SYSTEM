import { storageService } from './storageService';
import type { Coupon, CouponUsage } from '../types';

export const couponService = {
  getCoupons: (): Coupon[] => {
    return storageService.get<Coupon[]>(storageService.KEYS.COUPONS) || [];
  },

  getCouponUsages: (): CouponUsage[] => {
    return storageService.get<CouponUsage[]>(storageService.KEYS.COUPON_USAGES) || [];
  },

  addCoupon: (coupon: Omit<Coupon, 'couponId' | 'currentUsageCount' | 'totalDiscountGiven' | 'totalRevenueGenerated' | 'createdAt' | 'createdBy'>): Coupon => {
    const coupons = couponService.getCoupons();
    const newCoupon: Coupon = {
      ...coupon,
      couponId: storageService.generateId('coup'),
      currentUsageCount: 0,
      totalDiscountGiven: 0,
      totalRevenueGenerated: 0,
      createdAt: new Date().toISOString(),
      createdBy: 'admin@example.com'
    };
    coupons.unshift(newCoupon);
    storageService.set(storageService.KEYS.COUPONS, coupons);
    storageService.logActivity('CREATE_COUPON', `Created coupon code "${coupon.code}"`, 'coupon', newCoupon.couponId);
    return newCoupon;
  },

  updateCouponStatus: (couponId: string, status: Coupon['status']): void => {
    const coupons = couponService.getCoupons();
    const updated = coupons.map(c => c.couponId === couponId ? { ...c, status } : c);
    storageService.set(storageService.KEYS.COUPONS, updated);
  },

  deleteCoupon: (couponId: string): void => {
    const coupons = couponService.getCoupons();
    const filtered = coupons.filter(c => c.couponId !== couponId);
    storageService.set(storageService.KEYS.COUPONS, filtered);
    storageService.logActivity('DELETE_COUPON', `Deleted coupon ID ${couponId}`, 'coupon', couponId);
  },

  // VALIDATION & CALCULATION ENGINE
  validateCoupon: (
    code: string,
    orderTotal: number,
    itemCategories: string[],
    customerSegment?: string
  ): { valid: boolean; message: string; coupon?: Coupon } => {
    const coupons = couponService.getCoupons();
    const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase());

    if (!coupon) {
      return { valid: false, message: 'Invalid coupon code.' };
    }

    if (coupon.status !== 'ACTIVE') {
      return { valid: false, message: 'This coupon is no longer active.' };
    }

    // Expiry check
    const now = new Date();
    if (new Date(coupon.startDate) > now) {
      return { valid: false, message: 'This coupon has not started yet.' };
    }
    if (new Date(coupon.expiryDate) < now) {
      return { valid: false, message: 'This coupon has expired.' };
    }

    // Limit check
    if (coupon.currentUsageCount >= coupon.maxUsageCount) {
      return { valid: false, message: 'This coupon has reached its maximum usage limit.' };
    }

    // Minimum value check
    if (orderTotal < coupon.minimumOrderValue) {
      return { valid: false, message: `Minimum purchase of $${coupon.minimumOrderValue.toFixed(2)} required.` };
    }

    // Category restriction check
    if (coupon.applicableCategories && coupon.applicableCategories.length > 0) {
      const match = itemCategories.some(cat => coupon.applicableCategories.includes(cat));
      if (!match) {
        return { valid: false, message: 'Coupon is not applicable to any categories in the cart.' };
      }
    }

    // Segment restriction check
    if (coupon.targetSegment && coupon.targetSegment !== 'ALL') {
      if (customerSegment !== coupon.targetSegment) {
        return { valid: false, message: `Coupon is reserved for ${coupon.targetSegment} tier customers.` };
      }
    }

    return { valid: true, message: 'Coupon applied successfully!', coupon };
  },

  calculateDiscount: (coupon: Coupon, orderTotal: number): number => {
    if (coupon.type === 'PERCENTAGE') {
      return (orderTotal * coupon.value) / 100;
    }
    if (coupon.type === 'FIXED_AMOUNT') {
      return Math.min(coupon.value, orderTotal);
    }
    return 0; // Free shipping doesn't affect item total directly, handled in cart total
  },

  logCouponUsage: (couponId: string, usage: Omit<CouponUsage, 'usageId' | 'usedAt'>): void => {
    const usages = couponService.getCouponUsages();
    const newUsage: CouponUsage = {
      ...usage,
      usageId: storageService.generateId('use'),
      usedAt: new Date().toISOString()
    };
    usages.push(newUsage);
    storageService.set(storageService.KEYS.COUPON_USAGES, usages);

    // Update coupon stats
    const coupons = couponService.getCoupons();
    const updated = coupons.map(c => {
      if (c.couponId === couponId) {
        return {
          ...c,
          currentUsageCount: c.currentUsageCount + 1,
          totalDiscountGiven: c.totalDiscountGiven + usage.discountAmount,
          totalRevenueGenerated: c.totalRevenueGenerated + usage.orderTotal
        };
      }
      return c;
    });
    storageService.set(storageService.KEYS.COUPONS, updated);
  }
};

export default couponService;
