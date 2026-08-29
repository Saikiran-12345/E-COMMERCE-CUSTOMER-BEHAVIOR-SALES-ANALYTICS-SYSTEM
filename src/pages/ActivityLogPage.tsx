import React from 'react';

export const ActivityLogPage: React.FC = () => {
  return (
    <div>
      <h1 style={{ textAlign: 'left', fontSize: '1.8rem', margin: '0 0 1.5rem', color: 'var(--text-dark, #0f172a)' }}>
        System Activity Log
      </h1>
      <div style={{
        padding: '2rem',
        backgroundColor: 'var(--card-bg, #ffffff)',
        borderRadius: '12px',
        border: '1px solid var(--border-color, #e2e8f0)'
      }}>
        <p style={{ color: 'var(--text-muted, #64748b)' }}>Audit trail of actions taken in the analytics dashboard.</p>
      </div>
    </div>
  );
};
