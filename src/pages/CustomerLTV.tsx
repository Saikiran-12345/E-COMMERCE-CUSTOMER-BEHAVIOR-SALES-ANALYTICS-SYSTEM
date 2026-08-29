import React, { useState, useEffect } from 'react';
import { DollarSign, ShieldAlert, Award, TrendingUp, BarChart } from 'lucide-react';
import { ltvService } from '../services/ltvService';
import DataTable from '../components/common/DataTable';
import type { LTVRecord } from '../types';
import { ResponsiveContainer, BarChart as RechartBarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

export const CustomerLTV: React.FC = () => {
  const [ltvRecords, setLtvRecords] = useState<LTVRecord[]>([]);
  const [distribution, setDistribution] = useState<any[]>([]);

  useEffect(() => {
    setLtvRecords(ltvService.getLTVAnalysis());
    setDistribution(ltvService.getLTVDistribution());
  }, []);

  const columns = [
    { key: 'customerName', header: 'Customer Name', sortable: true },
    {
      key: 'segment',
      header: 'Segment Tier',
      sortable: true,
      render: (row: LTVRecord) => (
        <span style={{
          backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.15rem 0.5rem',
          borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700
        }}>{row.segment}</span>
      )
    },
    {
      key: 'historicalLTV',
      header: 'Historical LTV',
      sortable: true,
      render: (row: LTVRecord) => <span style={{ fontWeight: 600 }}>${row.historicalLTV.toFixed(2)}</span>
    },
    {
      key: 'predictedLTV',
      header: 'Predictive LTV',
      sortable: true,
      render: (row: LTVRecord) => <span style={{ fontWeight: 600, color: '#4f46e5' }}>${row.predictedLTV.toFixed(2)}</span>
    },
    {
      key: 'purchaseFrequency',
      header: 'Frequency (Orders/M)',
      sortable: true,
      render: (row: LTVRecord) => <span>{row.purchaseFrequency.toFixed(1)} orders</span>
    },
    {
      key: 'roi',
      header: 'CAC ROI',
      sortable: true,
      render: (row: LTVRecord) => {
        const roi = row.roi !== undefined ? row.roi : 0;
        const isPos = roi >= 0;
        return (
          <span style={{ color: isPos ? '#10b981' : '#ef4444', fontWeight: 600 }}>
            {isPos ? '+' : ''}{roi.toFixed(0)}%
          </span>
        );
      }
    }
  ];

  // Overall calculations
  const totalLTVValue = ltvRecords.reduce((acc, r) => acc + r.historicalLTV, 0);
  const avgLTVValue = ltvRecords.length > 0 ? totalLTVValue / ltvRecords.length : 0;
  const highestLTVRecord = ltvRecords[0];

  const COLORS = ['#818cf8', '#6366f1', '#4f46e5', '#312e81'];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <TrendingUp size={26} color="#4f46e5" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Customer Lifetime Value (LTV) Insights
        </h1>
      </div>

      {/* KPI METRICS */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '1.5rem'
      }}>
        {[
          { title: 'Cumulative Store LTV', value: `$${totalLTVValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: <DollarSign size={20} color="#4f46e5" /> },
          { title: 'Average Customer LTV', value: `$${avgLTVValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: <BarChart size={20} color="#10b981" /> },
          { title: 'Top Lifetime Champion', value: highestLTVRecord ? `${highestLTVRecord.customerName} ($${highestLTVRecord.historicalLTV.toFixed(0)})` : 'None', icon: <Award size={20} color="#f59e0b" /> },
          { title: 'Predictive ROI Target', value: '450%', icon: <ShieldAlert size={20} color="#a855f7" /> }
        ].map((card, idx) => (
          <div key={idx} style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748b)', fontWeight: 500 }}>{card.title}</span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0.2rem 0 0 0' }}>{card.value}</h3>
            </div>
            <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.5rem', borderRadius: '50%' }}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* COLUMN LAYOUT */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* LTV Ranking list table */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>LTV Valuation Cohorts</h2>
          <DataTable
            data={ltvRecords}
            columns={columns}
            searchPlaceholder="Search customer LTV values..."
            searchKey="customerName"
            exportFileName="customer_lifetime_value_report"
          />
        </div>

        {/* LTV Band Distribution Histogram */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem', textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0', textAlign: 'left' }}>LTV Volume Distribution</h2>
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RechartBarChart data={distribution} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" stroke="var(--text-muted, #94a3b8)" style={{ fontSize: '0.72rem' }} />
                <YAxis stroke="var(--text-muted, #94a3b8)" />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                  {distribution.map((_, index) => (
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

export default CustomerLTV;
