import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Brain } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { customerService } from '../services/customerService';
import { mlService } from '../services/mlService';
import { Badge } from '../components/common/Badge';

const COLORS = ['#3b82f6', '#94a3b8', '#a855f7', '#22c55e', '#ef4444']; // NEW, REGULAR, LOYAL, HIGH_VALUE, INACTIVE

export const CustomerBehavior: React.FC = () => {
  const [segmentData, setSegmentData] = useState<any[]>([]);
  const [segmentAverages, setSegmentAverages] = useState<any[]>([]);
  const [mlSegments, setMlSegments] = useState<any[]>([]);
  const [segmentMode, setSegmentMode] = useState<'RULE' | 'ML'>('RULE');
  const [behaviorInsights, setBehaviorInsights] = useState<string[]>([]);

  const loadData = () => {
    const allCustomers = customerService.getCustomers();

    // Segment Breakdown
    const breakdown = analyticsService.getCustomerSegmentBreakdown();
    setSegmentData(breakdown);

    // Calculate Averages per Segment
    const segGroups: { [key: string]: { totalSpend: number; totalOrders: number; count: number } } = {
      NEW: { totalSpend: 0, totalOrders: 0, count: 0 },
      REGULAR: { totalSpend: 0, totalOrders: 0, count: 0 },
      LOYAL: { totalSpend: 0, totalOrders: 0, count: 0 },
      HIGH_VALUE: { totalSpend: 0, totalOrders: 0, count: 0 },
      INACTIVE: { totalSpend: 0, totalOrders: 0, count: 0 }
    };

    allCustomers.forEach((c) => {
      if (c.segment in segGroups) {
        segGroups[c.segment].totalSpend += c.totalSpending;
        segGroups[c.segment].totalOrders += c.totalOrders;
        segGroups[c.segment].count += 1;
      }
    });

    const averages = Object.entries(segGroups).map(([name, data]) => ({
      segment: name,
      avgSpending: data.count > 0 ? parseFloat((data.totalSpend / data.count).toFixed(2)) : 0,
      avgOrders: data.count > 0 ? parseFloat((data.totalOrders / data.count).toFixed(1)) : 0,
      count: data.count
    }));
    setSegmentAverages(averages);

    // Generate Behavior Insights
    const insights: string[] = [];
    const highValueCount = segGroups.HIGH_VALUE.count;
    const inactiveCount = segGroups.INACTIVE.count;
    const loyalCount = segGroups.LOYAL.count;

    if (highValueCount > 0) {
      insights.push(`We have ${highValueCount} High Value customer(s) contributing to a high share of total sales. Maintain high touch VIP engagements.`);
    }
    if (inactiveCount > 0) {
      insights.push(`${inactiveCount} customer(s) are currently marked as Inactive (no orders in over 120 days). Trigger a win-back email campaign.`);
    }
    if (loyalCount > 0) {
      insights.push(`Loyal customers place an average of ${segGroups.LOYAL.count > 0 ? (segGroups.LOYAL.totalOrders / segGroups.LOYAL.count).toFixed(1) : 0} orders each. Cross-sell new categories to raise AOV.`);
    }
    if (allCustomers.length > 0) {
      const avgLtv = allCustomers.reduce((sum, c) => sum + c.totalSpending, 0) / allCustomers.length;
      insights.push(`Average Customer Lifetime Value (LTV) is $${avgLtv.toFixed(2)} across all cohorts.`);
    }

    setBehaviorInsights(insights);
    setMlSegments(mlService.getMLSegmentsSummary());
  };

  useEffect(() => {
    loadData();
  }, []);

  const activePieData = (() => {
    if (segmentMode === 'RULE') return segmentData;
    const totalMlCount = mlSegments.reduce((sum, s) => sum + s.count, 0);
    return mlSegments.map((s) => ({
      name: s.name,
      value: s.count,
      percentage: totalMlCount > 0 ? (s.count / totalMlCount) * 100 : 0
    }));
  })();

  const activeTableData = (() => {
    if (segmentMode === 'RULE') return segmentAverages;
    return mlSegments.map((s) => ({
      segment: s.name,
      avgSpending: s.avgSpending,
      avgOrders: s.avgOrders,
      count: s.count
    }));
  })();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Brain size={26} color="#4f46e5" />
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
            Customer Behavior Analysis
          </h1>
        </div>

        {/* Toggle Mode Swapper */}
        <div style={{ display: 'flex', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '8px', overflow: 'hidden' }}>
          <button
            onClick={() => setSegmentMode('RULE')}
            style={{
              padding: '0.5rem 1.1rem',
              border: 'none',
              backgroundColor: segmentMode === 'RULE' ? '#4f46e5' : 'var(--card-bg, #ffffff)',
              color: segmentMode === 'RULE' ? '#ffffff' : 'var(--text-main, #334155)',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Rule-Based Segments
          </button>
          <button
            onClick={() => setSegmentMode('ML')}
            style={{
              padding: '0.5rem 1.1rem',
              border: 'none',
              backgroundColor: segmentMode === 'ML' ? '#8b5cf6' : 'var(--card-bg, #ffffff)',
              color: segmentMode === 'ML' ? '#ffffff' : 'var(--text-main, #334155)',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            AI KMeans Segments
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {/* Segment Distribution Pie Chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Customer Segment Distribution
          </h3>
          <div style={{ width: '100%', height: '300px', display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '50%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    innerRadius={45}
                  >
                    {activePieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [value, 'Customers']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              {activePieData.map((seg, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span style={{ fontWeight: '600', color: 'var(--text-main, #334155)' }}>{seg.name}:</span>
                  <span style={{ color: 'var(--text-muted, #64748b)' }}>{seg.value} ({seg.percentage.toFixed(1)}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Segment Averages Bar Chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Average Spending by Segment
          </h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeTableData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="segment" stroke="var(--text-muted, #64748b)" fontSize={12} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`$${value}`, 'Avg Spending']} />
                <Legend />
                <Bar dataKey="avgSpending" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Avg Spend ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Segment Metrics Details and insights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Cohort Averages Table */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Cohort Metric Performance Details
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
                  <th style={{ padding: '0.5rem 1rem' }}>Cohort Segment</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Total Accounts</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Avg Order Count</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Avg Expenditure</th>
                </tr>
              </thead>
              <tbody>
                {activeTableData.map((avg, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                    <td style={{ padding: '0.65rem 1rem', fontWeight: '600' }}>
                      <Badge label={avg.segment} type="segment" />
                    </td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>{avg.count}</td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>{avg.avgOrders} orders</td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'right', fontWeight: '600', color: '#16a34a' }}>${avg.avgSpending.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Behavioral Insights and Rules panel */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem', textAlign: 'left' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)' }}>
            Behavioral Strategy Insights
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {behaviorInsights.map((insight, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: 'var(--bg-main, #f8fafc)',
                  borderLeft: '4px solid #4f46e5',
                  padding: '0.75rem 1rem',
                  borderRadius: '0 8px 8px 0',
                  fontSize: '0.85rem',
                  lineHeight: '1.5',
                  color: 'var(--text-main, #334155)'
                }}
              >
                {insight}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--border-color, #e2e8f0)', fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>
            {segmentMode === 'RULE' ? (
              <>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: 'var(--text-dark, #334155)' }}>Active Classification Rules:</div>
                • <strong>HIGH_VALUE:</strong> Spent ≥ $2000 AND placed ≥ 8 orders.<br />
                • <strong>LOYAL:</strong> Placed ≥ 5 orders.<br />
                • <strong>NEW:</strong> Exactly 1 order placed within last 30 days.<br />
                • <strong>INACTIVE:</strong> Last purchase was over 120 days ago.
              </>
            ) : (
              <>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: 'var(--text-dark, #334155)' }}>Active Machine Learning Engine:</div>
                • <strong>KMeans Clustering:</strong> Clusters generated using standard scaling on Recency, Frequency, and Monetary (RFM) values.<br />
                • <strong>VIP Segment (ML_HIGH_VALUE):</strong> Auto-mapped based on cluster center centroid values with high monetary density.
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerBehavior;
