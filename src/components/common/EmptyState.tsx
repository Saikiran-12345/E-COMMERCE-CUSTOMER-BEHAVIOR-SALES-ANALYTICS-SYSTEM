import React from 'react';
import { HelpCircle } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No records found',
  description = 'Try adjusting your filters or search terms to find what you are looking for.',
  icon,
  actionText,
  onAction
}) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '3rem 1.5rem',
      backgroundColor: 'var(--card-bg, #ffffff)',
      border: '1px dashed var(--border-color, #cbd5e1)',
      borderRadius: '12px',
      textAlign: 'center',
      maxWidth: '450px',
      margin: '2rem auto',
      boxSizing: 'border-box'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-main, #f8fafc)',
        padding: '1rem',
        borderRadius: '50%',
        color: 'var(--text-muted, #94a3b8)',
        marginBottom: '1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon || <HelpCircle size={32} />}
      </div>
      
      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-dark, #0f172a)', margin: '0 0 0.5rem 0' }}>
        {title}
      </h3>
      
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', margin: '0 0 1.25rem 0', lineHeight: 1.5 }}>
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          style={{
            backgroundColor: '#4f46e5',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '0.5rem 1.25rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05))',
            transition: 'background-color 0.15s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4338ca'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#4f46e5'}
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
