import React from 'react';

interface GaugeChartProps {
  value: number; // 0 to 100
  title?: string;
  label?: string;
  color?: string;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  title,
  label,
  color = '#10b981'
}) => {
  const percentage = Math.min(Math.max(value, 0), 100);
  
  // SVG arc calculation parameters
  const radius = 50;
  const strokeWidth = 10;
  const circumference = Math.PI * radius; // 180 degrees arc
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div style={{
      backgroundColor: 'var(--card-bg, #ffffff)',
      border: '1px solid var(--border-color, #e2e8f0)',
      borderRadius: '12px',
      padding: '1.25rem',
      boxShadow: 'var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05))',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '160px',
      boxSizing: 'border-box'
    }}>
      {title && (
        <span style={{
          fontSize: '0.8rem',
          fontWeight: 600,
          color: 'var(--text-muted, #64748b)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '0.75rem',
          textAlign: 'center'
        }}>
          {title}
        </span>
      )}

      <div style={{ position: 'relative', width: '120px', height: '65px' }}>
        <svg width="120" height="70" viewBox="0 0 120 70">
          {/* Background Arc */}
          <path
            d="M 10 60 A 50 50 0 0 1 110 60"
            fill="none"
            stroke="var(--bg-main, #f1f5f9)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Foreground (Progress) Arc */}
          <path
            d="M 10 60 A 50 50 0 0 1 110 60"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease-out' }}
          />
        </svg>

        {/* Text values overlay */}
        <div style={{
          position: 'absolute',
          bottom: '2px',
          left: 0,
          right: 0,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-dark, #0f172a)' }}>
            {percentage.toFixed(0)}%
          </span>
          {label && (
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #64748b)', fontWeight: 500, marginTop: '-0.1rem' }}>
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default GaugeChart;
