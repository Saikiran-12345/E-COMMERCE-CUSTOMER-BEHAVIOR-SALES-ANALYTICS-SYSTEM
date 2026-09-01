import React, { useState, useEffect } from 'react';
import { TrendingUp, Cpu, RefreshCw, BarChart } from 'lucide-react';
import { storageService } from '../services/storageService';
import { forecastingService } from '../services/forecastingService';
import type { Order, ForecastScenario, SalesForecast } from '../types';
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export const ForecastingDashboard: React.FC = () => {
  const [scenarios, setScenarios] = useState<ForecastScenario[]>([]);
  const [activeScenarioIdx, setActiveScenarioIdx] = useState<number>(0);
  
  // What-If multipliers state
  const [trafficScale, setTrafficScale] = useState<number>(1.0); // 100%
  const [conversionScale, setConversionScale] = useState<number>(1.0);
  const [aovScale, setAovScale] = useState<number>(1.0);
  const [whatIfForecast, setWhatIfForecast] = useState<SalesForecast[]>([]);

  // Raw monthly history
  const [historicalData, setHistoricalData] = useState<{ date: string; value: number }[]>([]);

  const loadData = () => {
    const orders = storageService.get<Order[]>(storageService.KEYS.ORDERS) || [];
    
    // Group orders by month
    const monthlyMap: Record<string, number> = {};
    orders.forEach(o => {
      const month = o.orderDate.slice(0, 7); // YYYY-MM
      monthlyMap[month] = (monthlyMap[month] || 0) + o.totalAmount;
    });

    const sortedHistory = Object.entries(monthlyMap).map(([date, value]) => ({
      date,
      value
    })).sort((a, b) => a.date.localeCompare(b.date));

    setHistoricalData(sortedHistory);

    if (sortedHistory.length > 0) {
      const forecastScenarios = forecastingService.generateForecastScenarios(sortedHistory);
      setScenarios(forecastScenarios);
      
      const whatIfRes = forecastingService.runWhatIfScenario(sortedHistory, 1.0, 1.0, 1.0);
      setWhatIfForecast(whatIfRes);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSliderChange = (type: 'traffic' | 'conversion' | 'aov', val: number) => {
    if (type === 'traffic') setTrafficScale(val);
    else if (type === 'conversion') setConversionScale(val);
    else setAovScale(val);
  };

  // Re-run simulation when multipliers change
  useEffect(() => {
    if (historicalData.length === 0) return;
    const res = forecastingService.runWhatIfScenario(
      historicalData,
      conversionScale,
      trafficScale,
      aovScale
    );
    setWhatIfForecast(res);
  }, [trafficScale, conversionScale, aovScale, historicalData]);

  const handleResetSliders = () => {
    setTrafficScale(1.0);
    setConversionScale(1.0);
    setAovScale(1.0);
  };

  const activeScenario = scenarios[activeScenarioIdx];

  // Combine history + active scenario for chart rendering
  const chartData = React.useMemo(() => {
    if (historicalData.length === 0 || !activeScenario) return [];
    
    const hist = historicalData.map(h => ({
      date: h.date,
      Actual: h.value
    }));

    const fore = activeScenario.forecasts.map(f => ({
      date: f.date,
      Forecast: f.predictedRevenue,
      Lower: f.lowerBound,
      Upper: f.upperBound
    }));

    return [...hist, ...fore];
  }, [historicalData, activeScenario]);

  // Combine history + what-if scenario for chart rendering
  const whatIfChartData = React.useMemo(() => {
    if (historicalData.length === 0 || whatIfForecast.length === 0) return [];
    
    const hist = historicalData.map(h => ({
      date: h.date,
      Actual: h.value
    }));

    const fore = whatIfForecast.map(f => ({
      date: f.date,
      Simulation: f.predictedRevenue,
      Lower: f.lowerBound,
      Upper: f.upperBound
    }));

    return [...hist, ...fore];
  }, [historicalData, whatIfForecast]);

  const sliderContainerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <TrendingUp size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Advanced Predictive Sales Forecasting
        </h1>
      </div>

      {/* MULTI-SCENARIO SELECTOR */}
      <div style={{
        display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'start'
      }}>
        {/* Model Projection Chart */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Cpu size={18} color="#10b981" /> Forecast Extrapolations (Confidence Bounds)
            </h2>
            
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {scenarios.map((sc, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveScenarioIdx(idx)}
                  style={{
                    padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                    backgroundColor: activeScenarioIdx === idx ? sc.color : 'var(--card-bg, #ffffff)',
                    color: activeScenarioIdx === idx ? '#ffffff' : 'var(--text-main, #334155)',
                    fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  {sc.model}
                </button>
              ))}
            </div>
          </div>

          <div style={{ width: '100%', height: '320px' }}>
            {chartData.length === 0 ? (
              <p style={{ color: 'var(--text-muted, #64748b)', textAlign: 'center', padding: '2rem' }}>No data to forecast.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                  <XAxis dataKey="date" stroke="var(--text-muted, #94a3b8)" />
                  <YAxis stroke="var(--text-muted, #94a3b8)" />
                  <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                  <Legend />
                  {/* Confidence Interval shaded area */}
                  <Area dataKey="Lower" stroke="none" fill="#10b981" fillOpacity={0.08} name="Confidence Lower Bound" />
                  <Area dataKey="Upper" stroke="none" fill="#10b981" fillOpacity={0.08} name="Confidence Upper Bound" />
                  
                  <Line type="monotone" dataKey="Actual" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} name="Historical Actual" />
                  <Line type="monotone" dataKey="Forecast" stroke="#10b981" strokeDasharray="5 5" strokeWidth={2.5} dot={{ r: 4 }} name="Extrapolated Forecast" />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Model info details card */}
        {activeScenario && (
          <div style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1.25rem'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Model Performance</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted, #64748b)', display: 'block' }}>Active Scenario</span>
                <strong style={{ fontSize: '1rem', color: activeScenario.color }}>{activeScenario.scenarioName}</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted, #64748b)' }}>MAPE Error</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ef4444' }}>
                    {activeScenario.mape !== undefined ? `${activeScenario.mape}%` : 'N/A'}
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted, #64748b)' }}>RMSE Margin</span>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                    {activeScenario.rmse !== undefined ? `$${activeScenario.rmse.toFixed(0)}` : 'N/A'}
                  </div>
                </div>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color, #e2e8f0)', margin: '0.5rem 0' }} />
              <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.8rem', lineHeight: '1.5' }}>
                The Mean Absolute Percentage Error (MAPE) and Root Mean Squared Error (RMSE) are calculated against the last 6 months of historical values. Lower scores represent better alignment.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* WHAT-IF SIMULATOR INTERFACE */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BarChart size={18} color="#10b981" /> Strategic "What-If" Business Simulator
          </h2>
          <button
            onClick={handleResetSliders}
            style={{
              padding: '0.35rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
              backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
              fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem'
            }}
          >
            <RefreshCw size={12} /> Reset Assumptions
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '2rem', alignItems: 'center' }}>
          {/* Sliders panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={sliderContainerStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: 600 }}>Traffic Volume Growth</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>{((trafficScale - 1) * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={trafficScale}
                onChange={(e) => handleSliderChange('traffic', parseFloat(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            <div style={sliderContainerStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: 600 }}>Checkout Conversion Rate</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>{((conversionScale - 1) * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={conversionScale}
                onChange={(e) => handleSliderChange('conversion', parseFloat(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            <div style={sliderContainerStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ fontWeight: 600 }}>Average Order Value (AOV)</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>{((aovScale - 1) * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={aovScale}
                onChange={(e) => handleSliderChange('aov', parseFloat(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>
          </div>

          {/* Simulation Chart */}
          <div style={{ width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={whatIfChartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                <XAxis dataKey="date" stroke="var(--text-muted, #94a3b8)" />
                <YAxis stroke="var(--text-muted, #94a3b8)" />
                <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                <Legend />
                <Line type="monotone" dataKey="Actual" stroke="#10b981" strokeWidth={2} name="Historical Actual" />
                <Line type="monotone" dataKey="Simulation" stroke="#a855f7" strokeWidth={2.5} name="Simulated Outcome" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForecastingDashboard;
