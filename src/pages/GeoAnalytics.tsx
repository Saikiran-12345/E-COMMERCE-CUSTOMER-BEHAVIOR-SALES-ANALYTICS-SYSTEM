import React, { useState, useEffect } from 'react';
import { Globe, MapPin, DollarSign, Users, ClipboardCheck } from 'lucide-react';
import { geoService } from '../services/geoService';
import DataTable from '../components/common/DataTable';
import type { GeoRegion } from '../types';
import { ResponsiveContainer, BarChart as RechartBarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const GeoAnalytics: React.FC = () => {
  const [regions, setRegions] = useState<GeoRegion[]>([]);
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    setRegions(geoService.getGeoRegions());
    setSummary(geoService.getGeoMetrics());
  }, []);

  const columns = [
    { key: 'city', header: 'City', sortable: true },
    { key: 'state', header: 'State/Region', sortable: true },
    { key: 'country', header: 'Country', sortable: true },
    {
      key: 'totalCustomers',
      header: 'Customers',
      sortable: true
    },
    {
      key: 'totalOrders',
      header: 'Orders',
      sortable: true
    },
    {
      key: 'totalRevenue',
      header: 'Revenue Generated',
      sortable: true,
      render: (row: GeoRegion) => <span style={{ fontWeight: 600 }}>${row.totalRevenue.toFixed(2)}</span>
    },
    {
      key: 'avgOrderValue',
      header: 'Average AOV',
      sortable: true,
      render: (row: GeoRegion) => <span>${row.avgOrderValue.toFixed(2)}</span>
    },
    {
      key: 'growthRate',
      header: 'Growth (YoY)',
      sortable: true,
      render: (row: GeoRegion) => (
        <span style={{ color: row.growthRate >= 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
          {row.growthRate >= 0 ? '+' : ''}{row.growthRate.toFixed(1)}%
        </span>
      )
    }
  ];

  // Colors mapping for charts
  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#0369a1', '#64748b'];

  const sortedChartData = [...regions].sort((a, b) => b.totalRevenue - a.totalRevenue).slice(0, 6);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Globe size={26} color="#4f46e5" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Geographic Regional Sales Analytics
        </h1>
      </div>

      {/* KPI METRIC CARDS */}
      {summary && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem', marginBottom: '1.5rem'
        }}>
          {[
            { title: 'Global Cities Served', value: regions.length, icon: <MapPin size={20} color="#4f46e5" /> },
            { title: 'Aggregate Revenue', value: `$${summary.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: <DollarSign size={20} color="#10b981" /> },
            { title: 'Registered Geo-Customers', value: summary.totalCustomers.toLocaleString(), icon: <Users size={20} color="#f59e0b" /> },
            { title: 'Completed Regional Orders', value: summary.totalOrders.toLocaleString(), icon: <ClipboardCheck size={20} color="#6b7280" /> }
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
      )}

      {/* GRID COLUMN SECTION */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Table of regions */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Regional Markets Directory</h2>
          <DataTable
            data={regions}
            columns={columns}
            searchPlaceholder="Search cities or states..."
            searchKey="city"
            exportFileName="geographic_sales_report"
          />
        </div>

        {/* Top Cities Chart */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem', textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0', textAlign: 'left' }}>Top Revenue Cities</h2>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RechartBarChart data={sortedChartData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                <XAxis type="number" stroke="var(--text-muted, #94a3b8)" style={{ fontSize: '0.7rem' }} />
                <YAxis type="category" dataKey="city" stroke="var(--text-muted, #94a3b8)" style={{ fontSize: '0.75rem' }} />
                <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                <Bar dataKey="totalRevenue" radius={[0, 4, 4, 0]}>
                  {sortedChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </RechartBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeoAnalytics;
