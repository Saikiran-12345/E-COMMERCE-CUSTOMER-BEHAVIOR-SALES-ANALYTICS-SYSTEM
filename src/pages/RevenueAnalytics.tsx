import React, { useState, useEffect } from 'react';
import { DollarSign, Landmark, Percent, Layers, BarChart, LineChart } from 'lucide-react';
import { storageService } from '../services/storageService';
import { geoService } from '../services/geoService';
import type { Order, Product, Category } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend, BarChart as RechartBarChart, Bar, Cell } from 'recharts';

export const RevenueAnalytics: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Tab/filter options
  const [selectedDimension, setSelectedDimension] = useState<'category' | 'segment' | 'city'>('category');

  useEffect(() => {
    setOrders(storageService.get<Order[]>(storageService.KEYS.ORDERS) || []);
    setProducts(storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || []);
    setCategories(storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || []);
  }, []);

  // Compute overall totals
  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  
  // Calculate average order profit based on cost metrics
  let totalCost = 0;
  orders.forEach(o => {
    o.items.forEach(item => {
      // Find cost from products database
      const prod = products.find(p => p.productId === item.productId);
      const cost = prod ? prod.cost : item.price * 0.6; // fallback 60% cost
      totalCost += cost * item.quantity;
    });
  });

  const grossProfit = totalRevenue - totalCost;
  const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const repeatPurchasersRatio = 64.5; // dummy target ratio

  // Dimension breakdowns
  const breakdownData = React.useMemo(() => {
    if (selectedDimension === 'category') {
      return categories.map(cat => ({
        name: cat.name,
        value: cat.revenue || 0
      }));
    } else if (selectedDimension === 'segment') {
      const segmentsMap: Record<string, number> = {};
      orders.forEach(o => {
        // Find customer segment if possible, else group default
        const cust = storageService.get<any[]>('demo_customers')?.find(c => c.customerId === o.customerId);
        const seg = cust ? cust.segment : 'REGULAR';
        segmentsMap[seg] = (segmentsMap[seg] || 0) + o.totalAmount;
      });
      return Object.entries(segmentsMap).map(([name, value]) => ({ name, value }));
    } else {
      // breakdown by geo cities
      const regions = geoService.getGeoRegions();
      return regions.map(r => ({
        name: r.city,
        value: r.totalRevenue
      }));
    }
  }, [orders, categories, selectedDimension]);

  // Months trend breakdown
  const monthlyTrendData = React.useMemo(() => {
    const monthlyMap: Record<string, number> = {};
    orders.forEach(o => {
      const month = o.orderDate.slice(0, 7); // YYYY-MM
      monthlyMap[month] = (monthlyMap[month] || 0) + o.totalAmount;
    });
    return Object.entries(monthlyMap).map(([date, revenue]) => ({
      date,
      Revenue: revenue,
      Profit: revenue * (grossMargin / 100)
    })).sort((a, b) => a.date.localeCompare(b.date));
  }, [orders, grossMargin]);

  const COLORS = ['#10b981', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#6b7280'];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Landmark size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Multi-Dimensional Revenue Analytics
        </h1>
      </div>

      {/* KPI METRIC CARDS */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '1.5rem'
      }}>
        {[
          { title: 'Gross Revenue Accrued', value: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: <DollarSign size={20} color="#10b981" /> },
          { title: 'Estimated Margin Profit', value: `$${grossProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: <Landmark size={20} color="#10b981" /> },
          { title: 'Gross Margin Percentage', value: `${grossMargin.toFixed(1)}%`, icon: <Percent size={20} color="#f59e0b" /> },
          { title: 'Revenue Concentration (Top)', value: `${repeatPurchasersRatio.toFixed(1)}%`, icon: <Layers size={20} color="#a855f7" /> }
        ].map((card, idx) => (
          <div key={idx} style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748b)', fontWeight: 500 }}>{card.title}</span>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, margin: '0.2rem 0 0 0' }}>{card.value}</h3>
            </div>
            <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.5rem', borderRadius: '50%' }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* REVENUE TIMELINE HISTORICAL CHART */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem'
      }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <LineChart size={18} color="#10b981" /> Historical Revenue & Estimated Profit Trend
        </h2>
        <div style={{ width: '100%', height: '320px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="var(--text-muted, #94a3b8)" />
              <YAxis stroke="var(--text-muted, #94a3b8)" />
              <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
              <Legend />
              <Area type="monotone" dataKey="Revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
              <Area type="monotone" dataKey="Profit" stroke="#10b981" fillOpacity={1} fill="url(#colorProf)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* DIMENSION ANALYSIS GRID */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BarChart size={18} color="#10b981" /> Revenue Breakdown by Dimension
          </h2>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            {(['category', 'segment', 'city'] as const).map((dim) => (
              <button
                key={dim}
                onClick={() => setSelectedDimension(dim)}
                style={{
                  padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)',
                  backgroundColor: selectedDimension === dim ? '#10b981' : 'var(--card-bg, #ffffff)',
                  color: selectedDimension === dim ? '#ffffff' : 'var(--text-main, #334155)',
                  fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize'
                }}
              >
                {dim}
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <RechartBarChart data={breakdownData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 5 }}>
              <XAxis type="number" stroke="var(--text-muted, #94a3b8)" />
              <YAxis type="category" dataKey="name" stroke="var(--text-muted, #94a3b8)" />
              <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {breakdownData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </RechartBarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default RevenueAnalytics;
