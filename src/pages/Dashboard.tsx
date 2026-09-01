import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  DollarSign,
  ClipboardList,
  Users,
  TrendingUp,
  Percent,
  RefreshCw,
  ShoppingBag as CartIcon
} from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import { storageService } from '../services/storageService';
import type { ActivityLog } from '../types';
import { Badge } from '../components/common/Badge';

const COLORS = ['#10b981', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const Dashboard: React.FC = () => {
  const [kpis, setKpis] = useState(analyticsService.getKPIs());
  const [categoryData, setCategoryData] = useState(analyticsService.getCategoryPerformance());
  const [topProducts, setTopProducts] = useState(analyticsService.getTopProducts());
  const [salesTrends, setSalesTrends] = useState(analyticsService.getSalesTrends());
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);

  const loadData = () => {
    setKpis(analyticsService.getKPIs());
    setCategoryData(analyticsService.getCategoryPerformance());
    setTopProducts(analyticsService.getTopProducts());
    setSalesTrends(analyticsService.getSalesTrends());
    setRecentLogs(
      (storageService.get<ActivityLog[]>(storageService.KEYS.ACTIVITY_LOGS) || []).slice(0, 5)
    );
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Dashboard Insights
        </h1>
        <button
          onClick={loadData}
          style={{
            backgroundColor: 'var(--card-bg, #ffffff)',
            border: '1px solid var(--border-color, #cbd5e1)',
            color: 'var(--text-main, #334155)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--btn-ghost-hover, #f1f5f9)')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'var(--card-bg, #ffffff)')}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Total Revenue */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Revenue</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${kpis.totalRevenue.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Total Orders */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#d1fae5', color: '#10b981', padding: '0.75rem', borderRadius: '10px' }}>
            <ClipboardList size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Orders</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {kpis.totalOrders}
            </h3>
          </div>
        </div>

        {/* Average Order Value */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#9333ea', padding: '0.75rem', borderRadius: '10px' }}>
            <Percent size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Avg Order Value</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${kpis.averageOrderValue.toFixed(2)}
            </h3>
          </div>
        </div>

        {/* Repeat Customer Rate */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#ffedd5', color: '#ea580c', padding: '0.75rem', borderRadius: '10px' }}>
            <Users size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Repeat Customer Rate</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {kpis.repeatCustomerRate.toFixed(1)}%
            </h3>
          </div>
        </div>

        {/* Conversion Rate */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.75rem', borderRadius: '10px' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Conversion Rate</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {kpis.conversionRate.toFixed(1)}%
            </h3>
          </div>
        </div>

        {/* Abandonment Rate */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '0.75rem', borderRadius: '10px' }}>
            <CartIcon size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Cart Abandonment</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {kpis.cartAbandonmentRate.toFixed(1)}%
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts Block */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }} className="grid-charts">
        {/* Sales Trend Chart */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Revenue & Order Growth Trends (2026)
          </h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrends}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color, #e2e8f0)" />
                <XAxis dataKey="month" stroke="var(--text-muted, #64748b)" fontSize={12} />
                <YAxis stroke="var(--text-muted, #64748b)" fontSize={12} />
                <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Product Categories Revenue Distribution
          </h3>
          <div style={{ width: '100%', height: '300px', display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '50%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="revenue"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={50}
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`$${parseFloat(String(value)).toFixed(2)}`, 'Revenue']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              {categoryData.map((cat, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span style={{ fontWeight: '500', color: 'var(--text-main, #334155)' }}>{cat.category}:</span>
                  <span style={{ color: 'var(--text-muted, #64748b)' }}>${cat.revenue.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grid for Bottom items: top products & recent activities */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '1.5rem'
      }} className="grid-bottom">
        {/* Top selling products table */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem', overflow: 'hidden' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Top Performing Products by Income
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
                  <th style={{ padding: '0.5rem 1rem' }}>Product Name</th>
                  <th style={{ padding: '0.5rem 1rem' }}>Category</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Units Sold</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((prod, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                    <td style={{ padding: '0.65rem 1rem', fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>{prod.name}</td>
                    <td style={{ padding: '0.65rem 1rem' }}>
                      <Badge label={prod.category} variant="info" />
                    </td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'center', fontWeight: '500' }}>{prod.sales}</td>
                    <td style={{ padding: '0.65rem 1rem', textAlign: 'right', fontWeight: '600', color: '#16a34a' }}>${prod.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Activity logs panel */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', margin: '0 0 1rem', color: 'var(--text-dark, #0f172a)', textAlign: 'left' }}>
            Recent Actions Log
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentLogs.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                No recent system actions logged.
              </div>
            ) : (
              recentLogs.map((log) => {
                const date = new Date(log.timestamp);
                const timeString = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                return (
                  <div key={log.logId} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color, #f1f5f9)', paddingBottom: '0.75rem' }}>
                    <div style={{ backgroundColor: '#f1f5f9', padding: '0.35rem', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted, #64748b)' }}>
                      {log.action.split('_')[0]}
                    </div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--text-main, #334155)', margin: 0 }}>
                        {log.details}
                      </p>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        by {log.user} • {timeString}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
