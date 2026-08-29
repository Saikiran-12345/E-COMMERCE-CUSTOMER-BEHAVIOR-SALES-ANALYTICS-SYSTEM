import { describe, it, expect } from 'vitest';
import { campaignService } from '../src/services/campaignService';
import type { Campaign } from '../src/types';

describe('Campaign Performance and ROI Calculations', () => {
  const mockCampaign: Campaign = {
    campaignId: 'camp-101',
    name: 'Holiday Promotional Campaign',
    type: 'EMAIL',
    status: 'ACTIVE',
    targetSegment: 'LOYAL',
    startDate: '2024-11-01',
    endDate: '2024-11-30',
    budget: 4000.0,
    actualSpend: 3800.0,
    impressions: 50000,
    clicks: 4500,
    conversions: 380,
    revenueAttributed: 18500.00,
    description: 'Holiday special discount email blast targeting loyal tiers.',
    createdBy: 'admin@example.com',
    createdAt: '2024-10-25'
  };

  it('should compute CTR (Click-Through Rate) correctly', () => {
    const metrics = campaignService.calculateMetrics(mockCampaign);
    expect(metrics.ctr).toBe((4500 / 50000) * 100);
  });

  it('should compute Conversion Rate correctly from clicks', () => {
    const metrics = campaignService.calculateMetrics(mockCampaign);
    expect(metrics.conversionRate).toBe((380 / 4500) * 100);
  });

  it('should calculate CPC (Cost Per Click) correctly', () => {
    const metrics = campaignService.calculateMetrics(mockCampaign);
    expect(metrics.cpc).toBe(3800 / 4500);
  });

  it('should compute ROI (Return on Investment) based on revenue and spend', () => {
    const metrics = campaignService.calculateMetrics(mockCampaign);
    const expectedRoi = ((18500 - 3800) / 3800) * 100;
    expect(metrics.roi).toBe(expectedRoi);
  });

  it('should handle zero conversions/clicks gracefully without division by zero', () => {
    const zeroCamp: Campaign = {
      ...mockCampaign,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      actualSpend: 0
    };
    const metrics = campaignService.calculateMetrics(zeroCamp);
    expect(metrics.ctr).toBe(0);
    expect(metrics.conversionRate).toBe(0);
    expect(metrics.cpc).toBe(0);
    expect(metrics.roi).toBe(0);
  });
});
