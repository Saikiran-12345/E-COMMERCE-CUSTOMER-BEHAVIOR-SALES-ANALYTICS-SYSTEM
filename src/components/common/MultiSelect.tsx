import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Search } from 'lucide-react';

export interface Option {
  value: string;
  label: string;
}

interface MultiSelectProps {
  options: Option[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  label?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  selectedValues,
  onChange,
  placeholder = 'Select options...',
  label
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggleOption = (value: string) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter(val => val !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  const removeValue = (value: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selectedValues.filter(val => val !== value));
  };

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', position: 'relative', width: '100%' }}>
      {label && <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>{label}</span>}
      
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          minHeight: '38px',
          padding: '0.25rem 0.75rem',
          border: '1px solid var(--border-color, #cbd5e1)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.25rem',
          backgroundColor: 'var(--card-bg, #ffffff)',
          cursor: 'pointer',
          boxSizing: 'border-box'
        }}
      >
        {selectedValues.length === 0 ? (
          <span style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.875rem' }}>{placeholder}</span>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
            {selectedValues.map(val => {
              const option = options.find(o => o.value === val);
              return (
                <span
                  key={val}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                    backgroundColor: '#e0e7ff',
                    color: '#4f46e5',
                    padding: '0.1rem 0.45rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 500
                  }}
                >
                  {option ? option.label : val}
                  <button
                    onClick={(e) => removeValue(val, e)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      color: '#4f46e5',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}
        <ChevronDown size={16} style={{ color: 'var(--text-muted, #94a3b8)', marginLeft: '0.5rem', flexShrink: 0 }} />
      </div>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          marginTop: '0.25rem',
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #cbd5e1)',
          borderRadius: '8px',
          boxShadow: 'var(--shadow-lg, 0 10px 15px -3px rgb(0 0 0 / 0.1))',
          zIndex: 50,
          maxHeight: '220px',
          overflowY: 'auto'
        }}>
          <div style={{
            position: 'sticky',
            top: 0,
            backgroundColor: 'var(--card-bg, #ffffff)',
            padding: '0.5rem',
            borderBottom: '1px solid var(--border-color, #f1f5f9)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}>
            <Search size={14} style={{ color: 'var(--text-muted, #94a3b8)' }} />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              style={{
                border: 'none',
                width: '100%',
                fontSize: '0.8rem',
                outline: 'none',
                backgroundColor: 'transparent',
                color: 'var(--text-main, #334155)'
              }}
            />
          </div>
          <div style={{ padding: '0.25rem' }}>
            {filteredOptions.length === 0 ? (
              <div style={{ padding: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', textAlign: 'center' }}>
                No options found
              </div>
            ) : (
              filteredOptions.map(opt => {
                const isSelected = selectedValues.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={() => toggleOption(opt.value)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.45rem 0.5rem',
                      borderRadius: '5px',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? 'var(--bg-main, #f8fafc)' : 'transparent',
                      color: isSelected ? '#4f46e5' : 'var(--text-main, #334155)',
                      fontWeight: isSelected ? 600 : 400
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-main, #f8fafc)'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = isSelected ? 'var(--bg-main, #f8fafc)' : 'transparent'}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      readOnly
                      style={{ marginRight: '0.5rem', pointerEvents: 'none' }}
                    />
                    {opt.label}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
