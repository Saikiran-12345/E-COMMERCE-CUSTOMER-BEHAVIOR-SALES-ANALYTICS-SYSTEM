import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Moon, Sun, Palette, Save, CheckCircle, RotateCcw } from 'lucide-react';
import { storageService } from '../services/storageService';
import type { Settings } from '../types';
import type { ActivityLog } from '../types';

const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  currencySymbol: '$',
  dashboardPeriod: 'monthly',
  enableAlerts: true,
  enableRecommendations: true
};

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = storageService.get<Settings>(storageService.KEYS.SETTINGS);
    if (stored) setSettings(stored);
  }, []);

  const handleChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    storageService.set(storageService.KEYS.SETTINGS, settings);

    // Apply theme to document
    document.documentElement.setAttribute('data-theme', settings.theme);

    // Audit log
    const auditLogs = storageService.get<ActivityLog[]>(storageService.KEYS.ACTIVITY_LOGS) || [];
    auditLogs.unshift({
      logId: `log-${Date.now()}`,
      action: 'UPDATE_SETTINGS',
      details: `Settings saved: theme=${settings.theme}, currency=${settings.currencySymbol}, period=${settings.dashboardPeriod}`,
      user: 'admin@example.com',
      timestamp: new Date().toISOString()
    });
    storageService.set(storageService.KEYS.ACTIVITY_LOGS, auditLogs);

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setSaved(false);
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: 'var(--card-bg, #ffffff)',
    border: '1px solid var(--border-color, #e2e8f0)',
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '1.25rem',
    textAlign: 'left'
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-dark, #0f172a)',
    display: 'block',
    marginBottom: '0.5rem'
  };

  const selectStyle: React.CSSProperties = {
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--border-color, #cbd5e1)',
    borderRadius: '8px',
    fontSize: '0.85rem',
    backgroundColor: 'var(--bg-main, #f8fafc)',
    color: 'var(--text-main, #334155)',
    fontWeight: '500',
    minWidth: '200px'
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <SettingsIcon size={26} color="#4f46e5" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          System Settings
        </h1>
      </div>

      {/* Appearance */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Palette size={18} color="#4f46e5" /> Appearance
        </h3>

        <div style={{ marginBottom: '1.25rem' }}>
          <label style={labelStyle}>Color Theme</label>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', marginTop: 0, marginBottom: '0.75rem' }}>
            Choose between a light or dark interface. Theme is applied on Save.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {(['light', 'dark'] as const).map((mode) => (
              <div
                key={mode}
                onClick={() => handleChange('theme', mode)}
                style={{
                  border: `2px solid ${settings.theme === mode ? '#4f46e5' : 'var(--border-color, #e2e8f0)'}`,
                  borderRadius: '10px', padding: '0.75rem 1.5rem', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  backgroundColor: settings.theme === mode ? '#e0e7ff' : 'var(--bg-main, #f8fafc)',
                  color: settings.theme === mode ? '#4f46e5' : 'var(--text-main, #334155)',
                  fontWeight: settings.theme === mode ? '700' : '500', fontSize: '0.9rem',
                  transition: 'all 0.2s'
                }}
              >
                {mode === 'light' ? <Sun size={17} /> : <Moon size={17} />}
                {mode === 'light' ? 'Light Mode' : 'Dark Mode'}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Currency & Dashboard Period */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Display Preferences
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div>
            <label style={labelStyle}>Currency Symbol</label>
            <select value={settings.currencySymbol} onChange={(e) => handleChange('currencySymbol', e.target.value)} style={selectStyle}>
              <option value="$">$ — US Dollar (USD)</option>
              <option value="€">€ — Euro (EUR)</option>
              <option value="£">£ — British Pound (GBP)</option>
              <option value="¥">¥ — Japanese Yen (JPY)</option>
              <option value="₹">₹ — Indian Rupee (INR)</option>
              <option value="₩">₩ — South Korean Won (KRW)</option>
              <option value="C$">C$ — Canadian Dollar (CAD)</option>
              <option value="A$">A$ — Australian Dollar (AUD)</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Default Dashboard Period</label>
            <select value={settings.dashboardPeriod} onChange={(e) => handleChange('dashboardPeriod', e.target.value as Settings['dashboardPeriod'])} style={selectStyle}>
              <option value="daily">Daily View</option>
              <option value="weekly">Weekly View</option>
              <option value="monthly">Monthly View (Recommended)</option>
              <option value="yearly">Yearly View</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feature Toggles */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Feature Toggles
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { key: 'enableAlerts' as const, label: 'System Alerts & Notifications', desc: 'Enable automated alerts for low stock, abandoned carts, and revenue milestones.' },
            { key: 'enableRecommendations' as const, label: 'Product Recommendation Engine', desc: 'Show customer-specific product suggestions on the customer profiles page.' }
          ].map(({ key, label, desc }) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color, #f1f5f9)', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-dark, #0f172a)' }}>{label}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', marginTop: '0.1rem' }}>{desc}</div>
              </div>
              <div
                onClick={() => handleChange(key, !settings[key])}
                style={{
                  width: '46px', height: '26px', borderRadius: '999px', cursor: 'pointer',
                  backgroundColor: settings[key] ? '#4f46e5' : '#cbd5e1',
                  position: 'relative', transition: 'background-color 0.2s', flexShrink: 0
                }}
              >
                <div style={{
                  position: 'absolute', top: '3px', left: settings[key] ? '22px' : '3px',
                  width: '20px', height: '20px', backgroundColor: '#ffffff', borderRadius: '50%',
                  transition: 'left 0.2s', boxShadow: '0 1px 3px rgb(0 0 0 / 0.2)'
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save Controls */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <button
          onClick={handleSave}
          style={{
            backgroundColor: '#4f46e5', color: '#ffffff', border: 'none',
            borderRadius: '8px', padding: '0.65rem 1.5rem', fontSize: '0.9rem',
            fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}
        >
          <Save size={17} /> Save Settings
        </button>
        <button
          onClick={handleReset}
          style={{
            backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-main, #334155)',
            border: '1px solid var(--border-color, #cbd5e1)', borderRadius: '8px',
            padding: '0.65rem 1.25rem', fontSize: '0.9rem', fontWeight: '600',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}
        >
          <RotateCcw size={16} /> Reset to Defaults
        </button>

        {saved && (
          <div style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem', fontWeight: '600' }}>
            <CheckCircle size={17} /> Settings saved!
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
