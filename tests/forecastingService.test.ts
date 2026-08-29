import { describe, it, expect } from 'vitest';
import { forecastingService } from '../src/services/forecastingService';

describe('Sales Forecasting Engine', () => {
  const history = [
    { date: '2024-01', value: 1000 },
    { date: '2024-02', value: 1200 },
    { date: '2024-03', value: 1100 },
    { date: '2024-04', value: 1500 }
  ];

  it('should generate multiple model scenarios', () => {
    const sc = forecastingService.generateForecastScenarios(history);
    expect(sc.length).toBe(3); // Linear, SMA, Exp
    expect(sc[0].forecasts.length).toBe(6);
  });

  it('should scale predictions in what-if scenarios', () => {
    const baseline = forecastingService.runWhatIfScenario(history, 1, 1, 1);
    const scaled = forecastingService.runWhatIfScenario(history, 1.2, 1.1, 1.0); // +32% total scale
    
    expect(scaled[0].predictedRevenue).toBeGreaterThan(baseline[0].predictedRevenue);
  });
});
