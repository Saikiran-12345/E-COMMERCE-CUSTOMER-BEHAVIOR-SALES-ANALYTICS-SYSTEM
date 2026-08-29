import { storageService } from './storageService';
import type { GeoRegion } from '../types';

export const geoService = {
  getGeoRegions: (): GeoRegion[] => {
    return storageService.get<GeoRegion[]>(storageService.KEYS.GEO_REGIONS) || [];
  },

  getGeoMetrics: () => {
    const regions = geoService.getGeoRegions();
    
    const totalRevenue = regions.reduce((acc, r) => acc + r.totalRevenue, 0);
    const totalCustomers = regions.reduce((acc, r) => acc + r.totalCustomers, 0);
    const totalOrders = regions.reduce((acc, r) => acc + r.totalOrders, 0);
    const avgAOV = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      regions,
      totalRevenue,
      totalCustomers,
      totalOrders,
      avgAOV
    };
  }
};

export default geoService;
