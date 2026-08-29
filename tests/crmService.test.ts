import { describe, it, expect, vi } from 'vitest';
import { crmService } from '../src/services/crmService';

describe('CRM Service Calculations', () => {
  it('should calculate healthy scores for highly active clients', () => {
    const health = crmService.calculateHealthScore(5, 12, 1800, 0);
    expect(health.score).toBeGreaterThanOrEqual(80);
    expect(health.grade).toBe('A');
  });

  it('should calculate lower grades for inactive clients with complaints', () => {
    const health = crmService.calculateHealthScore(150, 2, 80, 2);
    expect(health.score).toBeLessThanOrEqual(40);
    expect(health.grade).toBe('F');
  });
});
