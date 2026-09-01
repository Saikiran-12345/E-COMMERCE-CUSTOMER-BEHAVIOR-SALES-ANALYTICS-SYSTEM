import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        textAlign: 'center',
        padding: '2rem'
      }}
    >
      <div
        style={{
          width: '80px',
          height: '80px',
          backgroundColor: 'var(--alert-bg-warning, #fef3c7)',
          color: 'var(--alert-fg-warning, #d97706)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem'
        }}
      >
        <FileQuestion size={40} />
      </div>
      <h1 style={{ fontSize: '3rem', fontWeight: '800', margin: '0 0 0.5rem', color: 'var(--text-dark, #0f172a)' }}>
        404
      </h1>
      <h2 style={{ fontSize: '1.5rem', fontWeight: '600', margin: '0 0 1rem', color: 'var(--text-main, #334155)' }}>
        Page Not Found
      </h2>
      <p style={{ color: 'var(--text-muted, #64748b)', maxWidth: '400px', marginBottom: '2rem', lineHeight: '1.6' }}>
        The page you are looking for does not exist or has been moved. Check the URL or click the button below to return to the dashboard.
      </p>
      <Link
        to="/dashboard"
        style={{
          backgroundColor: '#10b981',
          color: '#ffffff',
          padding: '0.75rem 1.5rem',
          borderRadius: '8px',
          fontWeight: '600',
          textDecoration: 'none',
          fontSize: '0.9rem',
          boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
          transition: 'background-color 0.2s'
        }}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#047857')}
        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#10b981')}
      >
        Return to Dashboard
      </Link>
    </div>
  );
};
