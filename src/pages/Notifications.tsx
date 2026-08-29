import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, BellOff, AlertTriangle, Info, ShieldAlert, ShoppingCart, UserCheck, Milestone } from 'lucide-react';
import { storageService } from '../services/storageService';
import type { Notification } from '../types';

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  const loadData = () => {
    const data = storageService.get<Notification[]>(storageService.KEYS.NOTIFICATIONS) || [];
    setNotifications(
      data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    );
  };

  useEffect(() => {
    loadData();
  }, []);

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, isRead: true }));
    storageService.set(storageService.KEYS.NOTIFICATIONS, updated);
    setNotifications(updated);
    
    // Log audit log
    const auditLogs = storageService.get<any[]>(storageService.KEYS.ACTIVITY_LOGS) || [];
    auditLogs.unshift({
      logId: `log-${Date.now()}`,
      action: 'UPDATE_NOTIFICATIONS',
      details: 'Marked all notifications as read',
      user: 'admin@example.com',
      timestamp: new Date().toISOString()
    });
    storageService.set(storageService.KEYS.ACTIVITY_LOGS, auditLogs);
  };

  const clearAll = () => {
    storageService.set(storageService.KEYS.NOTIFICATIONS, []);
    setNotifications([]);

    // Log audit log
    const auditLogs = storageService.get<any[]>(storageService.KEYS.ACTIVITY_LOGS) || [];
    auditLogs.unshift({
      logId: `log-${Date.now()}`,
      action: 'DELETE_NOTIFICATIONS',
      details: 'Cleared all system notifications',
      user: 'admin@example.com',
      timestamp: new Date().toISOString()
    });
    storageService.set(storageService.KEYS.ACTIVITY_LOGS, auditLogs);
  };

  const markSingleRead = (notifId: string) => {
    const updated = notifications.map((n) =>
      n.notificationId === notifId ? { ...n, isRead: true } : n
    );
    storageService.set(storageService.KEYS.NOTIFICATIONS, updated);
    setNotifications(updated);
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.isRead;
    return true;
  });

  const getTitle = (type: Notification['type']) => {
    switch (type) {
      case 'LOW_STOCK':
        return 'Low Stock Alert';
      case 'ABANDONED_CART':
        return 'Abandoned Cart Warning';
      case 'REVENUE_MILESTONE':
        return 'Revenue Milestone Reached!';
      case 'NEW_CUSTOMER':
        return 'New Account Registration';
      case 'LARGE_ORDER':
        return 'High Value Order Detected';
      case 'INACTIVE_CUSTOMER':
        return 'Customer Inactivity Alert';
      default:
        return 'System Notification';
    }
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'LOW_STOCK':
        return <AlertTriangle size={18} color="#ea580c" />;
      case 'ABANDONED_CART':
        return <ShoppingCart size={18} color="#ef4444" />;
      case 'LARGE_ORDER':
        return <ShieldAlert size={18} color="#ef4444" />;
      case 'NEW_CUSTOMER':
        return <UserCheck size={18} color="#16a34a" />;
      case 'REVENUE_MILESTONE':
        return <Milestone size={18} color="#9333ea" />;
      default:
        return <Info size={18} color="#3b82f6" />;
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={26} color="#4f46e5" />
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
            System Alerts & Notifications
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            style={{
              backgroundColor: 'var(--card-bg, #ffffff)',
              border: '1px solid var(--border-color, #cbd5e1)',
              color: 'var(--text-main, #334155)',
              padding: '0.45rem 0.75rem',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: '600'
            }}
          >
            <option value="ALL">Show All Alerts</option>
            <option value="UNREAD">Show Unread Only</option>
          </select>

          {notifications.some((n) => !n.isRead) && (
            <button
              onClick={markAllRead}
              style={{
                backgroundColor: 'var(--card-bg, #ffffff)',
                border: '1px solid var(--border-color, #cbd5e1)',
                color: 'var(--text-main, #334155)',
                padding: '0.45rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Check size={14} />
              Mark All Read
            </button>
          )}

          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              style={{
                backgroundColor: '#fee2e2',
                border: 'none',
                color: '#ef4444',
                padding: '0.45rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Trash2 size={14} />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Notifications stack */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left' }}>
        {filteredNotifs.length === 0 ? (
          <div style={{
            backgroundColor: 'var(--card-bg, #ffffff)',
            border: '1px solid var(--border-color, #cbd5e1)',
            borderRadius: '12px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            color: 'var(--text-muted, #64748b)'
          }}>
            <BellOff size={36} style={{ marginBottom: '0.75rem', opacity: 0.5 }} />
            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500' }}>No active notifications to show.</p>
          </div>
        ) : (
          filteredNotifs.map((notif) => {
            const date = new Date(notif.timestamp);
            const displayTime = `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

            return (
              <div
                key={notif.notificationId}
                style={{
                  backgroundColor: notif.isRead ? 'var(--card-bg, #ffffff)' : 'var(--bg-main, #f8fafc)',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  borderLeft: notif.isRead ? '4px solid #cbd5e1' : '4px solid #4f46e5',
                  borderRadius: '8px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.85rem',
                  boxShadow: notif.isRead ? 'none' : '0 2px 4px -1px rgb(0 0 0 / 0.02)'
                }}
              >
                <div style={{ marginTop: '0.15rem' }}>
                  {getIcon(notif.type)}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
                      {getTitle(notif.type)}
                    </h4>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      {displayTime}
                    </span>
                  </div>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.85rem', color: 'var(--text-main, #475569)', lineHeight: '1.4' }}>
                    {notif.message}
                  </p>
                </div>

                {!notif.isRead && (
                  <button
                    onClick={() => markSingleRead(notif.notificationId)}
                    title="Mark as read"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#4f46e5',
                      cursor: 'pointer',
                      padding: '0.2rem',
                      borderRadius: '4px'
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#e0e7ff')}
                    onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <Check size={16} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notifications;
