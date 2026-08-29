import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

interface MainLayoutProps {
  onLogout: () => void;
  userEmail: string;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  unreadNotificationsCount: number;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  onLogout,
  userEmail,
  isDarkMode,
  onToggleTheme,
  unreadNotificationsCount
}) => {
  // For tablet/desktop: collapsible sidebar (icon-only mode)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // For mobile: overlay sidebar toggle
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 900;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarCollapsed(false);
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNavbarToggle = () => {
    if (isMobile) {
      setMobileSidebarOpen((p) => !p);
    } else {
      setSidebarCollapsed((p) => !p);
    }
  };

  const sidebarWidth = isMobile ? 0 : sidebarCollapsed ? 64 : 240;

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-main, #f8fafc)',
        color: 'var(--text-main, #334155)',
        position: 'relative'
      }}
    >
      {/* Accessibility: skip navigation link */}
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Mobile Overlay Backdrop */}
      {isMobile && mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.45)',
            zIndex: 40,
            backdropFilter: 'blur(2px)'
          }}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <div
        style={{
          position: isMobile ? 'fixed' : 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: isMobile ? (mobileSidebarOpen ? '240px' : '0px') : `${sidebarWidth}px`,
          overflow: 'hidden',
          transition: 'width 0.25s ease',
          zIndex: 50,
          flexShrink: 0
        }}
      >
        <Sidebar
          isOpen={!isMobile || mobileSidebarOpen}
          isCollapsed={!isMobile && sidebarCollapsed}
          onClose={() => setMobileSidebarOpen(false)}
          onLogout={onLogout}
          unreadNotificationsCount={unreadNotificationsCount}
        />
      </div>

      {/* Main Content Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          marginLeft: isMobile ? 0 : `${sidebarWidth}px`,
          transition: 'margin-left 0.25s ease'
        }}
      >
        {/* Header Navbar */}
        <Navbar
          onToggleSidebar={handleNavbarToggle}
          isDarkMode={isDarkMode}
          onToggleTheme={onToggleTheme}
          unreadNotificationsCount={unreadNotificationsCount}
          userEmail={userEmail}
        />

        {/* Page content */}
        <main
          id="main-content"
          tabIndex={-1}
          style={{
            flex: 1,
            padding: '1.5rem',
            overflowY: 'auto',
            width: '100%',
            boxSizing: 'border-box',
            outline: 'none'
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
