import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, User } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  unreadNotificationsCount: number;
  userEmail: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  isDarkMode,
  onToggleTheme,
  unreadNotificationsCount,
  userEmail
}) => {
  return (
    <header
      style={{
        height: '64px',
        backgroundColor: 'var(--sidebar-bg, #0f172a)',
        color: '#f8fafc',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }}
    >
      {/* Left section: Hamburger (mobile) and Brand / Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onToggleSidebar}
          style={{
            background: 'none',
            border: 'none',
            color: '#10b981',
            cursor: 'pointer',
            padding: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          className="hamburger-btn"
        >
          <Menu size={22} />
        </button>

        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0, color: '#10b981', letterSpacing: '-0.5px' }}>
          E-Commerce Analytics
        </h2>
      </div>

      {/* Right section: Theme, Notifications, Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            background: 'none',
            border: 'none',
            color: '#10b981',
            cursor: 'pointer',
            padding: '0.5rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            transition: 'background-color 0.2s'
          }}
        >
          {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Shortcut */}
        <Link
          to="/notifications"
          title="Notifications"
          style={{
            color: '#10b981',
            textDecoration: 'none',
            padding: '0.5rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            position: 'relative',
            transition: 'background-color 0.2s'
          }}
        >
          <Bell size={18} />
          {unreadNotificationsCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#ef4444'
              }}
            />
          )}
        </Link>

        {/* Vertical divider */}
        <div style={{ width: '1px', height: '24px', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />

        {/* Profile Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#10b981',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem',
              fontWeight: '700'
            }}
          >
            <User size={16} />
          </div>
          <div className="profile-text" style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f8fafc' }}>
              Demo Admin
            </span>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {userEmail}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .hamburger-btn {
            display: none !important;
          }
        }
        @media (max-width: 640px) {
          .profile-text {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
