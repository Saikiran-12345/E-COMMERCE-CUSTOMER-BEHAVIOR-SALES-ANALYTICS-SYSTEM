import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Folder,
  Users,
  FileText,
  ShoppingCart,
  Brain,
  BarChart3,
  DollarSign,
  ClipboardList,
  Bell,
  History,
  Database,
  Settings,
  LogOut,
  X,
  Package,
  Megaphone,
  Tag,
  RefreshCw,
  Landmark,
  Calendar,
  TrendingUp,
  Globe,
  Truck,
  Layers,
  Sliders,
  Search
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  isCollapsed?: boolean;
  onClose: () => void;
  onLogout: () => void;
  unreadNotificationsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  isCollapsed = false,
  onClose,
  onLogout,
  unreadNotificationsCount
}) => {
  const location = useLocation();

  const menuGroups = [
    {
      title: 'Operations',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/products', label: 'Products', icon: ShoppingBag },
        { path: '/categories', label: 'Categories', icon: Folder },
        { path: '/customers', label: 'Customers', icon: Users },
        { path: '/orders', label: 'Orders', icon: FileText },
        { path: '/crm', label: 'CRM Contacts', icon: Users },
        { path: '/inventory', label: 'Inventory ABC', icon: Package },
        { path: '/suppliers', label: 'Suppliers PO', icon: Truck },
        { path: '/product-variants', label: 'Option Variants', icon: Layers },
        { path: '/bulk-operations', label: 'Bulk Operations', icon: Sliders }
      ]
    },
    {
      title: 'Analytics',
      items: [
        { path: '/sales-analytics', label: 'Sales Analytics', icon: DollarSign },
        { path: '/product-analytics', label: 'Product Analytics', icon: BarChart3 },
        { path: '/customer-behavior', label: 'Customer Behavior', icon: Brain },
        { path: '/cart-activity', label: 'Cart Activity', icon: ShoppingCart },
        { path: '/revenue-analytics', label: 'Revenue Deep-Dive', icon: Landmark },
        { path: '/cohort-analysis', label: 'Retention Cohorts', icon: Calendar },
        { path: '/customer-ltv', label: 'LTV Analysis', icon: TrendingUp },
        { path: '/geo-analytics', label: 'Geo Distribution', icon: Globe },
        { path: '/forecasting-dashboard', label: 'Sales Forecasting', icon: TrendingUp }
      ]
    },
    {
      title: 'System & Marketing',
      items: [
        { path: '/global-search', label: 'Global Search', icon: Search },
        { path: '/campaigns', label: 'Campaign Ads', icon: Megaphone },
        { path: '/coupons', label: 'Discount Coupons', icon: Tag },
        { path: '/returns', label: 'Return Logistics', icon: RefreshCw },
        { path: '/reports', label: 'Reports', icon: ClipboardList },
        {
          path: '/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined
        },
        { path: '/activity', label: 'Activity Log', icon: History },
        { path: '/data-management', label: 'Data Management', icon: Database },
        { path: '/settings', label: 'Settings', icon: Settings }
      ]
    }
  ];

  const isActive = (path: string) => location.pathname === path;

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Main navigation"
      style={{
        width: isCollapsed ? '64px' : '240px',
        height: '100vh',
        backgroundColor: 'var(--sidebar-bg, #0f172a)',
        color: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        overflow: 'hidden',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        boxShadow: '2px 0 8px rgba(0,0,0,0.15)'
      }}
    >
      {/* Logo / Header */}
      <div
        style={{
          padding: isCollapsed ? '1.25rem 0' : '1.25rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            backgroundColor: '#4f46e5', padding: '0.4rem', borderRadius: '7px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#ffffff', flexShrink: 0
          }}>
            <BarChart3 size={18} />
          </div>
          {!isCollapsed && (
            <span style={{ fontWeight: '700', fontSize: '1rem', letterSpacing: '0.3px', whiteSpace: 'nowrap', color: '#f8fafc' }}>
              ShopAnalytics
            </span>
          )}
        </div>

        {/* Mobile close button */}
        {!isCollapsed && (
          <button
            onClick={onClose}
            aria-label="Close navigation sidebar"
            style={{
              background: 'none', border: 'none', color: '#94a3b8',
              cursor: 'pointer', padding: '0.25rem', display: 'flex',
              alignItems: 'center', borderRadius: '4px'
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <nav
        aria-label="Sidebar navigation"
        style={{ flex: 1, overflowY: 'auto', padding: isCollapsed ? '1rem 0' : '1rem 0.75rem' }}
      >
        {menuGroups.map((group, groupIdx) => (
          <div key={groupIdx} style={{ marginBottom: '1.25rem' }}>
            {!isCollapsed && (
              <h3 style={{
                fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '1px',
                color: '#475569', marginBottom: '0.4rem', paddingLeft: '0.5rem', fontWeight: '700'
              }}>
                {group.title}
              </h3>
            )}
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {group.items.map((item) => {
                const active = isActive(item.path);
                return (
                  <li key={item.path} style={{ marginBottom: '0.15rem' }}>
                    <Link
                      to={item.path}
                      aria-label={item.label}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => {
                        if (window.innerWidth < 900) onClose();
                      }}
                      title={isCollapsed ? item.label : undefined}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: isCollapsed ? '0.65rem' : '0.6rem 0.75rem',
                        borderRadius: '7px',
                        justifyContent: isCollapsed ? 'center' : 'flex-start',
                        color: active ? '#ffffff' : '#94a3b8',
                        backgroundColor: active ? '#4f46e5' : 'transparent',
                        textDecoration: 'none',
                        fontSize: '0.875rem',
                        fontWeight: active ? '600' : '400',
                        transition: 'all 0.15s ease',
                        position: 'relative'
                      }}
                      onMouseOver={(e) => {
                        if (!active) {
                          e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.07)';
                          e.currentTarget.style.color = '#f1f5f9';
                        }
                      }}
                      onMouseOut={(e) => {
                        if (!active) {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#94a3b8';
                        }
                      }}
                    >
                      <item.icon size={17} style={{ flexShrink: 0 }} />
                      {!isCollapsed && (
                        <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{item.label}</span>
                      )}
                      {!isCollapsed && item.badge !== undefined && (
                        <span style={{
                          backgroundColor: '#ef4444', color: '#ffffff',
                          borderRadius: '10px', padding: '0.1rem 0.45rem',
                          fontSize: '0.68rem', fontWeight: '700'
                        }}>
                          {item.badge}
                        </span>
                      )}
                      {/* Collapsed badge dot */}
                      {isCollapsed && item.badge !== undefined && (
                        <span style={{
                          position: 'absolute', top: '4px', right: '4px',
                          width: '8px', height: '8px', borderRadius: '50%',
                          backgroundColor: '#ef4444'
                        }} />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Logout Footer */}
      <div style={{
        padding: isCollapsed ? '0.75rem 0' : '0.75rem',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        flexShrink: 0
      }}>
        <button
          onClick={onLogout}
          aria-label="Logout"
          title={isCollapsed ? 'Logout' : undefined}
          style={{
            width: '100%', display: 'flex', alignItems: 'center',
            gap: '0.65rem', padding: isCollapsed ? '0.65rem' : '0.6rem 0.75rem',
            borderRadius: '7px', border: 'none', backgroundColor: 'transparent',
            color: '#f87171', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600',
            textAlign: 'left', transition: 'background-color 0.15s',
            justifyContent: isCollapsed ? 'center' : 'flex-start'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.12)')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <LogOut size={17} style={{ flexShrink: 0 }} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};
