import { describe, it, expect } from 'vitest';
import { supplierService } from '../src/services/supplierService';
import type { Supplier } from '../src/types';

describe('Supplier Scorecard and PO Service', () => {
  it('should retrieve registered partners successfully', () => {
    const list = supplierService.getSuppliers();
    expect(list).toBeDefined();
  });
});
