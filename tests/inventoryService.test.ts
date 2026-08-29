import { describe, it, expect } from 'vitest';
import { inventoryService } from '../src/services/inventoryService';

describe('Inventory Service', () => {
  it('should compute base warehouse metrics correctly', () => {
    const valuation = inventoryService.getInventoryValuation();
    expect(valuation).toBeDefined();
    expect(valuation.productCount).toBeGreaterThanOrEqual(0);
  });
});
