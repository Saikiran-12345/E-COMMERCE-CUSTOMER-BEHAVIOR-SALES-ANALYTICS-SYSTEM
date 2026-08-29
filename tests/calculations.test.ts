import { describe, it, expect } from 'vitest';
import { analyticsService } from '../src/services/analyticsService';

describe('Analytics Engine Calculation Rules', () => {
  describe('Customer Segmentation Engine (RFM rules)', () => {
    it('should classify customer as INACTIVE if recency is more than 120 days', () => {
      const segment = analyticsService.calculateSegment(3000, 10, 150);
      expect(segment).toBe('INACTIVE');
    });

    it('should classify customer as HIGH_VALUE if spending is >= 2000 and frequency is >= 8 and recency is active', () => {
      const segment = analyticsService.calculateSegment(2500, 9, 15);
      expect(segment).toBe('HIGH_VALUE');
    });

    it('should classify customer as LOYAL if frequency is >= 5 and they do not hit HIGH_VALUE metrics', () => {
      const segment = analyticsService.calculateSegment(800, 6, 20);
      expect(segment).toBe('LOYAL');
    });

    it('should classify customer as NEW if they have only 1 order and purchased within 30 days', () => {
      const segment = analyticsService.calculateSegment(150, 1, 10);
      expect(segment).toBe('NEW');
    });

    it('should classify customer as REGULAR if they fall outside other special rules', () => {
      const segment = analyticsService.calculateSegment(400, 3, 40);
      expect(segment).toBe('REGULAR');
    });
  });
});
