import React from 'react';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  pulse?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  variant = 'neutral',
  pulse = false
}) => {
  const getColors = (): { bg: string; text: string } => {
    switch (variant) {
      case 'success':
        return { bg: '#dcfce7', text: '#15803d' };
      case 'warning':
        return { bg: '#fef3c7', text: '#b45309' };
      case 'danger':
        return { bg: '#fee2e2', text: '#b91c1c' };
      case 'info':
        return { bg: '#e0f2fe', text: '#0369a1' };
      case 'neutral':
      default:
        return { bg: 'var(--bg-main, #f1f5f9)', text: 'var(--text-muted, #475569)' };
    }
  };

  const { bg, text } = getColors();

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      backgroundColor: bg,
      color: text,
      padding: '0.2rem 0.6rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: 700,
      whiteSpace: 'nowrap',
      lineHeight: 1.2
    }}>
      {pulse && (
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: text,
          display: 'inline-block',
          animation: 'pulse 1.5s infinite ease-in-out'
        }} />
      )}
      {label}

      <style>{`
        @keyframes pulse {
          0% {
            transform: scale(0.85);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
          100% {
            transform: scale(0.85);
            opacity: 0.5;
          }
        }
      `}</style>
    </span>
  );
};

export default StatusBadge;
