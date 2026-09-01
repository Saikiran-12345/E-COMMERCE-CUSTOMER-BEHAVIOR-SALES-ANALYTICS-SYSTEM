import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet, FileCode, Printer } from 'lucide-react';

interface ExportMenuProps {
  onExportCSV?: () => void;
  onExportJSON?: () => void;
  onExportPDF?: () => void;
  onPrint?: () => void;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({
  onExportCSV,
  onExportJSON,
  onExportPDF,
  onPrint
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const buttonStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem',
    padding: '0.45rem 0.9rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color, #cbd5e1)',
    backgroundColor: 'var(--card-bg, #ffffff)',
    color: 'var(--text-main, #334155)',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s'
  };

  const itemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    width: '100%',
    border: 'none',
    background: 'none',
    textAlign: 'left',
    fontSize: '0.8rem',
    color: 'var(--text-main, #334155)',
    cursor: 'pointer',
    borderRadius: '4px'
  };

  return (
    <div ref={menuRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button style={buttonStyle} onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-haspopup="true">
        <Download size={15} />
        <span>Export</span>
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '0.25rem',
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #cbd5e1)',
          borderRadius: '8px',
          boxShadow: 'var(--shadow, 0 4px 6px -1px rgb(0 0 0 / 0.1))',
          padding: '0.25rem',
          minWidth: '150px',
          zIndex: 40
        }}>
          {onExportCSV && (
            <button
              style={itemStyle}
              onClick={() => { onExportCSV(); setIsOpen(false); }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-main, #f8fafc)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <FileSpreadsheet size={14} color="#10b981" /> CSV Spreadsheets
            </button>
          )}

          {onExportJSON && (
            <button
              style={itemStyle}
              onClick={() => { onExportJSON(); setIsOpen(false); }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-main, #f8fafc)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <FileCode size={14} color="#10b981" /> JSON Structure
            </button>
          )}

          {onExportPDF && (
            <button
              style={itemStyle}
              onClick={() => { onExportPDF(); setIsOpen(false); }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-main, #f8fafc)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <FileText size={14} color="#ef4444" /> Adobe PDF Report
            </button>
          )}

          {onPrint && (
            <button
              style={itemStyle}
              onClick={() => { onPrint(); setIsOpen(false); }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-main, #f8fafc)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <Printer size={14} color="#6b7280" /> System Print
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ExportMenu;
