import { storageService } from './storageService';
import type { Campaign } from '../types';

export const campaignService = {
  getCampaigns: (): Campaign[] => {
    return storageService.get<Campaign[]>(storageService.KEYS.CAMPAIGNS) || [];
  },

  addCampaign: (campaign: Omit<Campaign, 'campaignId' | 'createdAt' | 'actualSpend' | 'impressions' | 'clicks' | 'conversions' | 'revenueAttributed'>): Campaign => {
    const campaigns = campaignService.getCampaigns();
    const newCamp: Campaign = {
      ...campaign,
      campaignId: storageService.generateId('camp'),
      actualSpend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      revenueAttributed: 0,
      createdAt: new Date().toISOString()
    };
    campaigns.unshift(newCamp);
    storageService.set(storageService.KEYS.CAMPAIGNS, campaigns);
    storageService.logActivity('CREATE_CAMPAIGN', `Created marketing campaign "${campaign.name}"`, 'campaign', newCamp.campaignId);
    return newCamp;
  },

  updateCampaign: (campaignId: string, updates: Partial<Campaign>): void => {
    const campaigns = campaignService.getCampaigns();
    const updated = campaigns.map(c => c.campaignId === campaignId ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c);
    storageService.set(storageService.KEYS.CAMPAIGNS, updated);
  },

  deleteCampaign: (campaignId: string): void => {
    const campaigns = campaignService.getCampaigns();
    const filtered = campaigns.filter(c => c.campaignId !== campaignId);
    storageService.set(storageService.KEYS.CAMPAIGNS, filtered);
    storageService.logActivity('DELETE_CAMPAIGN', `Deleted marketing campaign ID ${campaignId}`, 'campaign', campaignId);
  },

  // PERFORMANCE METRICS CALCULATORS
  calculateMetrics: (campaign: Campaign) => {
    const ctr = campaign.impressions > 0 ? (campaign.clicks / campaign.impressions) * 100 : 0;
    const conversionRate = campaign.clicks > 0 ? (campaign.conversions / campaign.clicks) * 100 : 0;
    const cpc = campaign.clicks > 0 ? campaign.actualSpend / campaign.clicks : 0;
    const roi = campaign.actualSpend > 0 ? ((campaign.revenueAttributed - campaign.actualSpend) / campaign.actualSpend) * 100 : 0;

    return {
      ctr,
      conversionRate,
      cpc,
      roi
    };
  }
};

export default campaignService;
