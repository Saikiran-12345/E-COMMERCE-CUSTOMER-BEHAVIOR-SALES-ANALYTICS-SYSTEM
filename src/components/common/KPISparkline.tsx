import React from 'react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface KPISparklineProps {
  title: string;
  value: string | number;
  change: number; // e.g. 5.4 for +5.4%, -2.1 for -2.1%
  sparklineData: { value: number }[];
  loading?: boolean;
}

export const KPISparkline: React.FC<KPISparklineProps> = ({
  title,
  value,
  change,
  sparklineData,
  loading = false
}) => {
  const isPositive = change >= 0;

  if (loading) {
    return (
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)',
        border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px',
        padding: '1.25rem',
        minWidth: '220px',
        height: '100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{
      backgroundColor: 'var(--card-bg, #ffffff)',
      border: '1px solid var(--border-color, #e2e8f0)',
      borderRadius: '12px',
      padding: '1.25rem',
      boxShadow: 'var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05))',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      minWidth: '220px'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted, #64748b)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {title}
        </span>
        <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-dark, #0f172a)', lineHeight: '1.2' }}>
          {value}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 600, color: isPositive ? '#10b981' : '#ef4444' }}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          <span>{isPositive ? '+' : ''}{change.toFixed(1)}%</span>
          <span style={{ color: 'var(--text-muted, #94a3b8)', fontWeight: 400, marginLeft: '0.25rem' }}>vs prev period</span>
        </div>
      </div>

      <div style={{ width: '80px', height: '45px', marginLeft: '1rem' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sparklineData}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={isPositive ? '#10b981' : '#ef4444'}
              strokeWidth={1.75}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default KPISparkline;
