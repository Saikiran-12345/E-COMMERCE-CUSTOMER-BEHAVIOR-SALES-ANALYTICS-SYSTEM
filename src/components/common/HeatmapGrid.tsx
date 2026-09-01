import React from 'react';

interface HeatmapGridProps {
  data: number[][]; // 7 days (rows) x 24 hours (cols)
  title?: string;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['12a', '2a', '4a', '6a', '8a', '10a', '12p', '2p', '4p', '6p', '8p', '10p'];

export const HeatmapGrid: React.FC<HeatmapGridProps> = ({ data, title }) => {
  // Find maximum value to compute color intensity
  const maxVal = Math.max(...data.flatMap(row => row), 1);

  // Return a shade of indigo/purple depending on value ratio
  const getCellColor = (value: number) => {
    if (value === 0) return 'var(--bg-main, #f8fafc)';
    const ratio = value / maxVal;
    
    // Indigo-based scales
    if (ratio < 0.2) return '#d1fae5'; // Indigo 100
    if (ratio < 0.4) return '#a7f3d0'; // Indigo 200
    if (ratio < 0.6) return '#34d399'; // Indigo 400
    if (ratio < 0.8) return '#10b981'; // Indigo 600
    return '#312e81'; // Indigo 900
  };

  return (
    <div style={{
      backgroundColor: 'var(--card-bg, #ffffff)',
      border: '1px solid var(--border-color, #e2e8f0)',
      borderRadius: '12px',
      padding: '1.25rem',
      boxShadow: 'var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05))',
      width: '100%'
    }}>
      {title && (
        <h3 style={{
          fontSize: '0.9rem',
          fontWeight: 700,
          color: 'var(--text-dark, #0f172a)',
          margin: '0 0 1.25rem 0',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          {title}
        </h3>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', overflowX: 'auto' }}>
        {/* Hours Label Header */}
        <div style={{ display: 'flex', paddingLeft: '40px', marginBottom: '0.15rem' }}>
          {Array.from({ length: 24 }).map((_, hIdx) => {
            // Label every 2 hours
            const shouldLabel = hIdx % 2 === 0;
            return (
              <div
                key={hIdx}
                style={{
                  flex: 1,
                  minWidth: '15px',
                  textAlign: 'center',
                  fontSize: '0.65rem',
                  fontWeight: 500,
                  color: 'var(--text-muted, #64748b)',
                  visibility: shouldLabel ? 'visible' : 'hidden'
                }}
              >
                {HOURS[hIdx / 2]}
              </div>
            );
          })}
        </div>

        {/* Days Rows */}
        {DAYS.map((day, dIdx) => (
          <div key={day} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: '40px',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--text-muted, #64748b)',
              textAlign: 'left'
            }}>
              {day}
            </div>
            
            <div style={{ display: 'flex', flex: 1, gap: '2px' }}>
              {data[dIdx]?.map((val, hIdx) => (
                <div
                  key={hIdx}
                  title={`${day} ${hIdx}:00 - ${val} orders`}
                  style={{
                    flex: 1,
                    minWidth: '14px',
                    height: '18px',
                    borderRadius: '2px',
                    backgroundColor: getCellColor(val),
                    transition: 'all 0.15s',
                    cursor: 'pointer'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'scale(1.15)';
                    e.currentTarget.style.zIndex = '1';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.zIndex = '0';
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '0.4rem',
        marginTop: '0.75rem',
        fontSize: '0.7rem',
        color: 'var(--text-muted, #64748b)'
      }}>
        <span>Less</span>
        <div style={{ width: '10px', height: '10px', backgroundColor: 'var(--bg-main, #f8fafc)', borderRadius: '2px' }} />
        <div style={{ width: '10px', height: '10px', backgroundColor: '#d1fae5', borderRadius: '2px' }} />
        <div style={{ width: '10px', height: '10px', backgroundColor: '#a7f3d0', borderRadius: '2px' }} />
        <div style={{ width: '10px', height: '10px', backgroundColor: '#34d399', borderRadius: '2px' }} />
        <div style={{ width: '10px', height: '10px', backgroundColor: '#10b981', borderRadius: '2px' }} />
        <div style={{ width: '10px', height: '10px', backgroundColor: '#312e81', borderRadius: '2px' }} />
        <span>More</span>
      </div>
    </div>
  );
};

export default HeatmapGrid;
