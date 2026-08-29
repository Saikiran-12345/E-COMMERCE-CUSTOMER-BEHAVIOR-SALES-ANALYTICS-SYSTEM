import { describe, it, expect } from 'vitest';
import { cohortService } from '../src/services/cohortService';

describe('Customer Cohort Analysis', () => {
  it('should compile monthly cohort grids successfully', () => {
    const cohorts = cohortService.generateCohortAnalysis();
    expect(cohorts).toBeDefined();
    if (cohorts.length > 0) {
      expect(cohorts[0].retentionByMonth.length).toBe(12);
      expect(cohorts[0].retentionByMonth[0]).toBe(100); // month 0 always 100%
    }
  });
});
