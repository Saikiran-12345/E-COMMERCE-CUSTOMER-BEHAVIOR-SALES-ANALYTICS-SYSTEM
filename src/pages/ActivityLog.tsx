import React, { useState, useEffect } from 'react';
import { Search, Trash2, Filter, Activity } from 'lucide-react';
import { storageService } from '../services/storageService';
import type { ActivityLog } from '../types';

const ACTION_LABELS: Record<string, string> = {
  'CREATE_PRODUCT': 'Product Created',
  'UPDATE_PRODUCT': 'Product Updated',
  'DELETE_PRODUCT': 'Product Deleted',
  'CREATE_CATEGORY': 'Category Created',
  'UPDATE_CATEGORY': 'Category Updated',
  'DELETE_CATEGORY': 'Category Deleted',
  'CREATE_CUSTOMER': 'Customer Added',
  'UPDATE_CUSTOMER': 'Customer Updated',
  'UPDATE_ORDER_STATUS': 'Order Status Changed',
  'CONFIRM_ORDER': 'Order Confirmed',
  'SHIP_ORDER': 'Order Shipped',
  'DELIVER_ORDER': 'Order Delivered',
  'CANCEL_ORDER': 'Order Cancelled',
  'UPDATE_NOTIFICATIONS': 'Notifications Updated',
  'DELETE_NOTIFICATIONS': 'Notifications Cleared',
  'RESET_DATA': 'Database Reset',
  'EXPORT_DATA': 'Data Exported',
  'IMPORT_DATA': 'Data Imported',
  'LOGIN': 'Admin Login',
  'LOGOUT': 'Admin Logout'
};

const getActionBadgeColor = (action: string): string => {
  if (action.startsWith('CREATE')) return '#16a34a';
  if (action.startsWith('UPDATE') || action.startsWith('CONFIRM') || action.startsWith('SHIP') || action.startsWith('DELIVER')) return '#10b981';
  if (action.startsWith('DELETE') || action.startsWith('CANCEL')) return '#ef4444';
  if (action.includes('RESET') || action.includes('EXPORT') || action.includes('IMPORT')) return '#9333ea';
  return '#64748b';
};

export const ActivityLogPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const loadData = () => {
    const data = storageService.get<ActivityLog[]>(storageService.KEYS.ACTIVITY_LOGS) || [];
    setLogs(data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  };

  useEffect(() => { loadData(); }, []);

  const clearLogs = () => {
    const entry: ActivityLog = {
      logId: `log-${Date.now()}`,
      user: 'admin@example.com',
      action: 'DELETE_AUDIT_LOGS',
      details: 'Activity log history cleared by administrator',
      timestamp: new Date().toISOString()
    };
    storageService.set(storageService.KEYS.ACTIVITY_LOGS, [entry]);
    setLogs([entry]);
  };

  const uniqueActions = Array.from(new Set(logs.map((l) => l.action)));

  const filteredLogs = logs.filter((log) => {
    const matchSearch =
      searchTerm === '' ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ACTION_LABELS[log.action] || log.action).toLowerCase().includes(searchTerm.toLowerCase());
    const matchAction = filterAction === 'ALL' || log.action === filterAction;
    return matchSearch && matchAction;
  });

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={26} color="#10b981" />
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
            Audit Activity Log
          </h1>
        </div>

        {logs.length > 1 && (
          <button
            onClick={clearLogs}
            style={{
              backgroundColor: '#fee2e2', border: 'none', color: '#ef4444',
              padding: '0.45rem 1rem', borderRadius: '8px', fontSize: '0.85rem',
              fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem'
            }}
          >
            <Trash2 size={15} /> Clear Log History
          </button>
        )}
      </div>

      {/* Summary Stats Bar */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem', marginBottom: '1.5rem'
      }}>
        {[
          { label: 'Total Events', value: logs.length, color: '#10b981' },
          { label: 'Creates', value: logs.filter(l => l.action.startsWith('CREATE')).length, color: '#16a34a' },
          { label: 'Updates', value: logs.filter(l => l.action.startsWith('UPDATE') || l.action === 'CONFIRM_ORDER' || l.action === 'SHIP_ORDER' || l.action === 'DELIVER_ORDER').length, color: '#f59e0b' },
          { label: 'Deletes', value: logs.filter(l => l.action.startsWith('DELETE') || l.action === 'CANCEL_ORDER').length, color: '#ef4444' }
        ].map((stat, idx) => (
          <div key={idx} style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '10px', padding: '1rem', textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>{stat.label}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: '700', color: stat.color, marginTop: '0.15rem' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Search & Filter Controls */}
      <div style={{
        display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center'
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search logs by detail, user, or action..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            style={{
              width: '100%', padding: '0.5rem 0.75rem 0.5rem 2.25rem',
              border: '1px solid var(--border-color, #cbd5e1)', borderRadius: '8px',
              fontSize: '0.85rem', backgroundColor: 'var(--card-bg, #ffffff)',
              color: 'var(--text-main, #334155)', boxSizing: 'border-box'
            }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Filter size={14} color="#94a3b8" />
          <select
            value={filterAction}
            onChange={(e) => { setFilterAction(e.target.value); setCurrentPage(1); }}
            style={{
              padding: '0.5rem 0.75rem', border: '1px solid var(--border-color, #cbd5e1)',
              borderRadius: '8px', fontSize: '0.85rem', backgroundColor: 'var(--card-bg, #ffffff)',
              color: 'var(--text-main, #334155)', fontWeight: '500'
            }}
          >
            <option value="ALL">All Actions</option>
            {uniqueActions.map((action) => (
              <option key={action} value={action}>{ACTION_LABELS[action] || action}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Log Table */}
      <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #cbd5e1)' }}>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>Action</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: '700' }}>Details</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: '700' }}>User</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: '700' }}>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                    No matching log entries found.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => {
                  const date = new Date(log.timestamp);
                  const displayTime = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                  return (
                    <tr key={log.logId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{
                          backgroundColor: getActionBadgeColor(log.action) + '20',
                          color: getActionBadgeColor(log.action),
                          padding: '0.2rem 0.6rem', borderRadius: '4px',
                          fontSize: '0.75rem', fontWeight: '700', whiteSpace: 'nowrap'
                        }}>
                          {ACTION_LABELS[log.action] || log.action}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-main, #334155)', maxWidth: '360px' }}>
                        {log.details}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted, #64748b)', whiteSpace: 'nowrap' }}>
                        {log.user}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted, #64748b)', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                        {displayTime}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderTop: '1px solid var(--border-color, #e2e8f0)', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-muted, #64748b)' }}>
              Showing {(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} events
            </span>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-main, #334155)' }}>«</button>
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-main, #334155)' }}>‹</button>
              <span style={{ padding: '0.3rem 0.75rem', backgroundColor: '#10b981', color: '#fff', borderRadius: '6px', fontWeight: '600' }}>{currentPage}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-main, #334155)' }}>›</button>
              <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} style={{ padding: '0.3rem 0.7rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-main, #334155)' }}>»</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogPage;
