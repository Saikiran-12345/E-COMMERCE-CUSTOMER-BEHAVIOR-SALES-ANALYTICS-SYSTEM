import { describe, it, expect } from 'vitest';
import { geoService } from '../src/services/geoService';

describe('Geographic Regional Analytics', () => {
  it('should compile regional distributions successfully', () => {
    const summary = geoService.getGeoMetrics();
    expect(summary).toBeDefined();
    expect(summary.regions.length).toBeGreaterThanOrEqual(0);
  });
});
