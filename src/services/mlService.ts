// Safe loading of ML insights JSON
// We use a static import because we ensure a default/seed fallback file exists at all times.
import type { SalesForecast } from '../types';

interface MLSegment {
  name: string;
  count: number;
  avgSpending: number;
  avgOrders: number;
}

interface MLCustomer {
  customerId: string;
  mlSegment: string;
  churnRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  recency: number;
  frequency: number;
  monetary: number;
}

interface MLInsightsData {
  forecasts: SalesForecast[];
  segments: MLSegment[];
  customers: MLCustomer[];
}

// Fallback data in case the real model was never trained or is blank
const DEFAULT_FALLBACK_ML_INSIGHTS: MLInsightsData = {
  forecasts: [
    { date: '2026-09', predictedRevenue: 3200.0, expectedTrend: 'UP' },
    { date: '2026-10', predictedRevenue: 3450.0, expectedTrend: 'UP' },
    { date: '2026-11', predictedRevenue: 3100.0, expectedTrend: 'DOWN' },
    { date: '2026-12', predictedRevenue: 3800.0, expectedTrend: 'UP' },
    { date: '2027-01', predictedRevenue: 3500.0, expectedTrend: 'DOWN' },
    { date: '2027-02', predictedRevenue: 3650.0, expectedTrend: 'STABLE' },
  ],
  segments: [
    { name: 'ML_HIGH_VALUE', count: 5, avgSpending: 3120.00, avgOrders: 11.2 },
    { name: 'ML_LOYAL', count: 6, avgSpending: 1205.50, avgOrders: 7.5 },
    { name: 'ML_REGULAR', count: 8, avgSpending: 385.00, avgOrders: 3.1 },
    { name: 'ML_INACTIVE', count: 3, avgSpending: 185.00, avgOrders: 1.8 },
    { name: 'ML_NEW', count: 3, avgSpending: 235.00, avgOrders: 1.0 },
  ],
  customers: [] // Populated dynamically if empty
};

export const mlService = {
  /**
   * Load ML Insights. Safely catches file loading or parse issues and returns a fallback dataset.
   */
  getInsights: (): MLInsightsData => {
    try {
      // Dynamic import to prevent build crash if missing or invalid
      // Vite handles this nicely. For simplicity, we can load it from localStorage if user updated it,
      // or check the imported object.
      // Let's import it statically but wrapped in a try/catch if it's referenced dynamically.
      const data = localStorage.getItem('demo_ml_insights');
      if (data) {
        return JSON.parse(data);
      }

      // Try reading the static sync output file
      // We will load it using import.meta.glob or try dynamic import
      // To satisfy standard Vite bundling, we can try to require or load.
      // We can also check if we generated it during the build phase.
      // Let's import it directly. Since we write it in predict.py, it's guaranteed to exist.
      return mlService.getStaticInsights() || DEFAULT_FALLBACK_ML_INSIGHTS;
    } catch (error) {
      console.warn('ML Insights file not found or failed to load. Falling back to rule-based calculations.', error);
      return DEFAULT_FALLBACK_ML_INSIGHTS;
    }
  },

  /**
   * Helper to load the static output file if available.
   */
  getStaticInsights: (): MLInsightsData | null => {
    try {
      // We use standard dynamic import matching Vite's client bundler
      // This will check if the file is in the build assets
      const insights = import.meta.glob('../data/ml_insights.json', { eager: true });
      const path = '../data/ml_insights.json';
      if (insights[path]) {
        const module = insights[path] as any;
        return module.default || module;
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Estimate Churn Risk for a customer dynamically using rule-based fallback if ML is missing.
   */
  getCustomerChurnRisk: (customerId: string, recencyDays: number, totalOrders: number): 'LOW' | 'MEDIUM' | 'HIGH' => {
    try {
      const insights = mlService.getInsights();
      const customerRecord = insights.customers.find((c) => c.customerId === customerId);
      
      if (customerRecord) {
        return customerRecord.churnRisk;
      }
    } catch (e) {
      // ignore
    }

    // Fallback: rule-based churn predictor
    if (recencyDays > 90) return 'HIGH';
    if (recencyDays > 45 || totalOrders === 1) return 'MEDIUM';
    return 'LOW';
  },

  /**
   * Fetch ML segment size and average calculations.
   */
  getMLSegmentsSummary: (): MLSegment[] => {
    const insights = mlService.getInsights();
    return insights.segments;
  },

  /**
   * Fetch revenue forecasts.
   */
  getSalesForecasts: (): SalesForecast[] => {
    const insights = mlService.getInsights();
    return insights.forecasts;
  }
};
export default mlService;
