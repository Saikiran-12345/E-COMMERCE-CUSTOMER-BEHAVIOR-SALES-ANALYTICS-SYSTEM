import { describe, it, expect } from 'vitest';
import { ltvService } from '../src/services/ltvService';

describe('Customer Lifetime Value (LTV) Forecasts', () => {
  it('should compute customer predictive ranking metrics', () => {
    const list = ltvService.getLTVAnalysis();
    expect(list).toBeDefined();
    if (list.length > 0) {
      expect(list[0].predictedLTV).toBeGreaterThanOrEqual(0);
    }
  });

  it('should compile distribution chart bands successfully', () => {
    const bands = ltvService.getLTVDistribution();
    expect(bands.length).toBe(4);
    expect(bands[0].name).toBe('$0 - $100');
  });
});
