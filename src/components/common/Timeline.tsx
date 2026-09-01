import React from 'react';

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  icon?: React.ReactNode;
  color?: string; // Dot color
}

interface TimelineProps {
  events: TimelineEvent[];
}

export const Timeline: React.FC<TimelineProps> = ({ events }) => {
  if (events.length === 0) {
    return (
      <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
        No timeline events recorded.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', paddingLeft: '1.5rem' }}>
      {/* Vertical line connector */}
      <div style={{
        position: 'absolute',
        top: '6px',
        bottom: '6px',
        left: '6px',
        width: '2px',
        backgroundColor: 'var(--border-color, #e2e8f0)',
        zIndex: 0
      }} />

      {events.map((event, idx) => (
        <div key={event.id || idx} style={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          paddingBottom: idx === events.length - 1 ? 0 : '1.5rem',
          zIndex: 1
        }}>
          {/* Bullet node */}
          <div style={{
            position: 'absolute',
            left: '-1.5rem',
            top: '4px',
            width: '14px',
            height: '14px',
            borderRadius: '50%',
            backgroundColor: 'var(--card-bg, #ffffff)',
            border: `3px solid ${event.color || '#10b981'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            boxSizing: 'border-box'
          }}>
            {event.icon && (
              <div style={{ position: 'absolute', transform: 'scale(0.6)' }}>
                {event.icon}
              </div>
            )}
          </div>

          {/* Event Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>
                {event.title}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #64748b)' }}>
                {new Date(event.timestamp).toLocaleString()}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-main, #334155)', margin: 0 }}>
              {event.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline;
