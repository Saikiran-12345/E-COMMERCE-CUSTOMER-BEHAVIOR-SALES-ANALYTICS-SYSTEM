import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search...'
}) => {
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        width: '100%',
        maxWidth: '360px'
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '12px',
          color: '#94a3b8',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <Search size={18} />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '0.55rem 2.5rem 0.55rem 2.5rem',
          borderRadius: '8px',
          border: '1px solid var(--border-color, #cbd5e1)',
          fontSize: '0.9rem',
          boxSizing: 'border-box',
          outline: 'none',
          backgroundColor: 'var(--input-bg, #ffffff)',
          color: 'var(--text-main, #1e293b)'
        }}
      />
      {value && (
        <button
          onClick={() => onChange('')}
          style={{
            position: 'absolute',
            right: '12px',
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: '0.2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};
export default SearchBar;
