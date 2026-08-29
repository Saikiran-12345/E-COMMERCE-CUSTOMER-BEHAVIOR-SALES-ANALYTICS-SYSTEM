import React from 'react';

export interface TabOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: TabOption[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'underline' | 'pills';
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'underline'
}) => {
  const getTabStyle = (isActive: boolean): React.CSSProperties => {
    const base: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.4rem',
      padding: '0.6rem 1rem',
      fontSize: '0.85rem',
      fontWeight: 600,
      cursor: 'pointer',
      border: 'none',
      background: 'none',
      transition: 'all 0.15s',
      outline: 'none',
      userSelect: 'none',
      whiteSpace: 'nowrap'
    };

    if (variant === 'underline') {
      return {
        ...base,
        borderBottom: isActive ? '2px solid #4f46e5' : '2px solid transparent',
        color: isActive ? '#4f46e5' : 'var(--text-muted, #64748b)',
        marginBottom: '-1px'
      };
    } else {
      return {
        ...base,
        borderRadius: '8px',
        backgroundColor: isActive ? '#4f46e5' : 'transparent',
        color: isActive ? '#ffffff' : 'var(--text-muted, #64748b)'
      };
    }
  };

  return (
    <div style={{
      display: 'flex',
      gap: '0.35rem',
      borderBottom: variant === 'underline' ? '1px solid var(--border-color, #e2e8f0)' : 'none',
      overflowX: 'auto',
      paddingBottom: variant === 'pills' ? '0.25rem' : 0,
      width: '100%',
      boxSizing: 'border-box'
    }} role="tablist">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => onChange(tab.id)}
            style={getTabStyle(isActive)}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #4f46e5';
              e.currentTarget.style.outlineOffset = '-2px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}
          >
            {tab.icon && <span style={{ display: 'flex', alignItems: 'center' }}>{tab.icon}</span>}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
