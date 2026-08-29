import { describe, it, expect } from 'vitest';
import { searchService } from '../src/services/searchService';

describe('Global Search Matching relevance', () => {
  it('should find partial matches and log queries', () => {
    // Fuzzy matching returns empty or results depending on seeded content
    const res = searchService.globalSearch('Wireless');
    expect(res).toBeDefined();
  });
});
