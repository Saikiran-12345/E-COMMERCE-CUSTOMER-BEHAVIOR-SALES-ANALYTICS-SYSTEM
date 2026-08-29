import React from 'react';

interface BadgeProps {
  label: string;
  type?: 'status' | 'payment' | 'segment' | 'general';
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple' | 'orange';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  type = 'general',
  variant
}) => {
  const getStyles = () => {
    let bg = '#e2e8f0';
    let fg = '#475569';

    const normalizedLabel = label.toUpperCase();

    // Deduce variant based on type and label if not explicitly provided
    let activeVariant = variant;
    if (!activeVariant) {
      if (type === 'status') {
        if (normalizedLabel === 'DELIVERED') activeVariant = 'success';
        else if (['PENDING', 'CONFIRMED'].includes(normalizedLabel)) activeVariant = 'warning';
        else if (['PROCESSING', 'SHIPPED'].includes(normalizedLabel)) activeVariant = 'info';
        else if (normalizedLabel === 'CANCELLED') activeVariant = 'danger';
        else if (normalizedLabel === 'RETURNED') activeVariant = 'orange';
      } else if (type === 'payment') {
        if (normalizedLabel === 'PAID') activeVariant = 'success';
        else if (normalizedLabel === 'PENDING') activeVariant = 'warning';
        else if (normalizedLabel === 'FAILED') activeVariant = 'danger';
        else if (normalizedLabel === 'REFUNDED') activeVariant = 'orange';
      } else if (type === 'segment') {
        if (normalizedLabel === 'HIGH_VALUE') activeVariant = 'success';
        else if (normalizedLabel === 'LOYAL') activeVariant = 'purple';
        else if (normalizedLabel === 'NEW') activeVariant = 'info';
        else if (normalizedLabel === 'REGULAR') activeVariant = 'neutral';
        else if (normalizedLabel === 'INACTIVE') activeVariant = 'danger';
      }
    }

    // Apply colors based on variant
    switch (activeVariant) {
      case 'success':
        bg = 'rgba(34, 197, 94, 0.15)';
        fg = '#166534';
        break;
      case 'warning':
        bg = 'rgba(234, 179, 8, 0.15)';
        fg = '#854d0e';
        break;
      case 'danger':
        bg = 'rgba(239, 68, 68, 0.15)';
        fg = '#991b1b';
        break;
      case 'info':
        bg = 'rgba(59, 130, 246, 0.15)';
        fg = '#1e40af';
        break;
      case 'purple':
        bg = 'rgba(168, 85, 247, 0.15)';
        fg = '#6b21a8';
        break;
      case 'orange':
        bg = 'rgba(249, 115, 22, 0.15)';
        fg = '#c2410c';
        break;
      case 'neutral':
      default:
        bg = 'rgba(100, 116, 139, 0.1)';
        fg = '#334155';
        break;
    }

    return {
      backgroundColor: bg,
      color: fg
    };
  };

  const style = getStyles();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.2rem 0.6rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: '600',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style
      }}
    >
      {label}
    </span>
  );
};
export default Badge;
