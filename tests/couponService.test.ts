import { describe, it, expect } from 'vitest';
import { couponService } from '../src/services/couponService';
import type { Coupon } from '../src/types';

describe('Discount Coupon Code Engine', () => {
  const dummyCoupon: Coupon = {
    couponId: 'c-001',
    code: 'SAVE20',
    type: 'PERCENTAGE',
    value: 20,
    minimumOrderValue: 50,
    maxUsageCount: 100,
    currentUsageCount: 0,
    applicableCategories: [],
    startDate: '2024-01-01',
    expiryDate: '2024-12-31',
    status: 'ACTIVE',
    description: 'Test coupon',
    createdBy: 'admin@example.com',
    createdAt: '2024-01-01',
    totalDiscountGiven: 0,
    totalRevenueGenerated: 0
  };

  it('should compute percentages correctly', () => {
    const disc = couponService.calculateDiscount(dummyCoupon, 100);
    expect(disc).toBe(20);
  });

  it('should cap fixed discount amounts to order values', () => {
    const fixedCoupon = { ...dummyCoupon, type: 'FIXED_AMOUNT' as const, value: 50 };
    const disc1 = couponService.calculateDiscount(fixedCoupon, 100);
    const disc2 = couponService.calculateDiscount(fixedCoupon, 30);
    
    expect(disc1).toBe(50);
    expect(disc2).toBe(30);
  });
});
