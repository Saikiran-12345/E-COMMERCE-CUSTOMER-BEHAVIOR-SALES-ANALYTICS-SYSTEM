import React, { useState } from 'react';
import { Database, Download, Upload, RotateCcw, CheckCircle, AlertTriangle } from 'lucide-react';
import { storageService } from '../services/storageService';
import type { ActivityLog } from '../types';

export const DataManagement: React.FC = () => {
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
  const [importText, setImportText] = useState('');
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'reset'>('export');

  const logActivity = (action: string, details: string) => {
    const auditLogs = storageService.get<ActivityLog[]>(storageService.KEYS.ACTIVITY_LOGS) || [];
    auditLogs.unshift({
      logId: `log-${Date.now()}`,
      action,
      details,
      user: 'admin@example.com',
      timestamp: new Date().toISOString()
    });
    storageService.set(storageService.KEYS.ACTIVITY_LOGS, auditLogs);
  };

  const handleExport = () => {
    const data: Record<string, any> = {};
    const keys = Object.values(storageService.KEYS);
    keys.forEach((key) => {
      const val = storageService.get<any>(key);
      data[key] = val;
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecommerce_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    logActivity('EXPORT_DATA', 'Full database exported to JSON backup file.');
    setStatus({ type: 'success', message: 'Data exported successfully! Check your downloads folder.' });
  };

  const handleImport = () => {
    if (!importText.trim()) {
      setStatus({ type: 'error', message: 'Import field is empty. Please paste JSON data.' });
      return;
    }

    try {
      const parsed = JSON.parse(importText.trim());
      
      if (typeof parsed !== 'object' || Array.isArray(parsed)) {
        setStatus({ type: 'error', message: 'Invalid format: JSON must be a top-level object with store keys.' });
        return;
      }

      // Only import recognised keys
      const allowedKeys = Object.values(storageService.KEYS);
      let importedCount = 0;

      for (const [key, value] of Object.entries(parsed)) {
        if (allowedKeys.includes(key)) {
          storageService.set(key, value);
          importedCount++;
        }
      }

      if (importedCount === 0) {
        setStatus({ type: 'error', message: 'No valid keys were found in the import. Data unchanged.' });
        return;
      }

      logActivity('IMPORT_DATA', `Successfully imported ${importedCount} dataset(s) from JSON backup.`);
      setStatus({ type: 'success', message: `Import successful! ${importedCount} datasets restored from your backup.` });
      setImportText('');
    } catch (err) {
      setStatus({ type: 'error', message: 'JSON parse error: Please ensure the pasted content is valid JSON.' });
    }
  };

  const handleReset = () => {
    if (!window.confirm('WARNING: This will permanently reset ALL data back to initial demo data. Are you sure?')) {
      return;
    }
    storageService.reset();
    logActivity('RESET_DATA', 'Full database reset to factory defaults by administrator.');
    setStatus({ type: 'success', message: 'All data has been reset to initial demo state!' });
  };

  const tabStyle = (tab: string) => ({
    padding: '0.6rem 1.25rem',
    border: '1px solid var(--border-color, #e2e8f0)',
    borderBottom: activeTab === tab ? '2px solid #4f46e5' : '1px solid var(--border-color, #e2e8f0)',
    backgroundColor: activeTab === tab ? 'var(--card-bg, #ffffff)' : 'var(--bg-main, #f8fafc)',
    color: activeTab === tab ? '#4f46e5' : 'var(--text-muted, #64748b)',
    fontWeight: activeTab === tab ? '700' : '500',
    fontSize: '0.85rem',
    cursor: 'pointer',
    borderRadius: '8px 8px 0 0',
    transition: 'all 0.2s'
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Database size={26} color="#4f46e5" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Data Management
        </h1>
      </div>

      {/* Status Message */}
      {status.type && (
        <div style={{
          backgroundColor: status.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: status.type === 'success' ? '#16a34a' : '#ef4444',
          border: `1px solid ${status.type === 'success' ? '#86efac' : '#fca5a5'}`,
          borderRadius: '8px', padding: '0.75rem 1rem',
          marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
          fontSize: '0.9rem', fontWeight: '500'
        }}>
          {status.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
          {status.message}
          <button
            onClick={() => setStatus({ type: null, message: '' })}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: 'inherit', lineHeight: 1 }}
          >×</button>
        </div>
      )}

      {/* Tab Bar */}
      <div style={{ display: 'flex', gap: 0, marginBottom: '-1px', zIndex: 1, position: 'relative' }}>
        <button style={tabStyle('export')} onClick={() => setActiveTab('export')}>
          Export Backup
        </button>
        <button style={tabStyle('import')} onClick={() => setActiveTab('import')}>
          Import Restore
        </button>
        <button style={tabStyle('reset')} onClick={() => setActiveTab('reset')}>
          Reset to Defaults
        </button>
      </div>

      {/* Tab Content */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)',
        border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '0 12px 12px 12px',
        padding: '2rem',
        textAlign: 'left'
      }}>
        {activeTab === 'export' && (
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', marginTop: 0 }}>
              Export Database Backup
            </h3>
            <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              Download a complete JSON snapshot of all application data — products, categories, customers, orders, cart activities, notifications, and settings. Store this file safely to restore the system later.
            </p>
            <ul style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.85rem', lineHeight: '1.8', paddingLeft: '1.25rem' }}>
              <li>Includes all 8 data stores (products, orders, customers, etc.)</li>
              <li>File name includes today's date for easy versioning</li>
              <li>Compatible with the Import Restore feature</li>
            </ul>
            <button
              onClick={handleExport}
              style={{
                marginTop: '1.25rem', backgroundColor: '#4f46e5', color: '#ffffff',
                border: 'none', borderRadius: '8px', padding: '0.65rem 1.5rem',
                fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}
            >
              <Download size={17} /> Download JSON Backup
            </button>
          </div>
        )}

        {activeTab === 'import' && (
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', marginTop: 0 }}>
              Import From JSON Backup
            </h3>
            <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              Paste the contents of a previously exported backup file below. Existing data for matching keys will be overwritten. Unrecognized keys are safely ignored.
            </p>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={`Paste your backup JSON here...\n\n{\n  "ecom_products": [...],\n  "ecom_orders": [...],\n  ...\n}`}
              rows={12}
              style={{
                width: '100%', fontFamily: 'monospace', fontSize: '0.8rem',
                border: '1px solid var(--border-color, #cbd5e1)', borderRadius: '8px',
                padding: '0.75rem', backgroundColor: 'var(--bg-main, #f8fafc)',
                color: 'var(--text-main, #334155)', lineHeight: '1.5', boxSizing: 'border-box',
                resize: 'vertical'
              }}
            />
            <button
              onClick={handleImport}
              style={{
                marginTop: '1rem', backgroundColor: '#10b981', color: '#ffffff',
                border: 'none', borderRadius: '8px', padding: '0.65rem 1.5rem',
                fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}
            >
              <Upload size={17} /> Restore From Backup
            </button>
          </div>
        )}

        {activeTab === 'reset' && (
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ef4444', marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={20} /> Reset Application Data
            </h3>
            <div style={{
              backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '8px', padding: '1rem',
              color: '#c2410c', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1.25rem'
            }}>
              <strong>⚠ Warning: This action is destructive and irreversible.</strong><br />
              Performing a reset will delete all current data (orders, customers, products, etc.) and restore the system to its original demo state. All custom edits and records created since installation will be permanently lost.
            </div>
            <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.9rem' }}>
              Before resetting, we recommend using the <strong>Export Backup</strong> tab to save a copy of your current data.
            </p>
            <button
              onClick={handleReset}
              style={{
                backgroundColor: '#ef4444', color: '#ffffff',
                border: 'none', borderRadius: '8px', padding: '0.65rem 1.5rem',
                fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '0.5rem'
              }}
            >
              <RotateCcw size={17} /> Reset to Factory Defaults
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataManagement;
