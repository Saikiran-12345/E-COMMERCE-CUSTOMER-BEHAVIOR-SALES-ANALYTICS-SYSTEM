import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { MainLayout } from './components/layout/MainLayout';

// Pages
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Categories } from './pages/Categories';
import { Customers } from './pages/Customers';
import { Orders } from './pages/Orders';
import { CartActivityPage } from './pages/CartActivityPage';
import { CustomerBehavior } from './pages/CustomerBehavior';
import { ProductAnalytics } from './pages/ProductAnalytics';
import { SalesAnalytics } from './pages/SalesAnalytics';
import { Reports } from './pages/Reports';
import { Notifications } from './pages/Notifications';
import { ActivityLogPage } from './pages/ActivityLog';
import { SettingsPage } from './pages/SettingsPage';
import { DataManagement } from './pages/DataManagement';
import { NotFound } from './pages/NotFound';

// New Expand Module Pages
import { CRM } from './pages/CRM';
import { Inventory } from './pages/Inventory';
import { Campaigns } from './pages/Campaigns';
import { Coupons } from './pages/Coupons';
import { Returns } from './pages/Returns';
import { RevenueAnalytics } from './pages/RevenueAnalytics';
import { CohortAnalysis } from './pages/CohortAnalysis';
import { CustomerLTV } from './pages/CustomerLTV';
import { GeoAnalytics } from './pages/GeoAnalytics';
import { Suppliers } from './pages/Suppliers';
import { ForecastingDashboard } from './pages/ForecastingDashboard';
import { ProductVariants } from './pages/ProductVariants';
import { BulkOperations } from './pages/BulkOperations';
import { GlobalSearch } from './pages/GlobalSearch';

export const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('demo_is_logged_in') === 'true';
  });

  const [userEmail, setUserEmail] = useState<string>(() => {
    return localStorage.getItem('demo_user_email') || '';
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('demo_dark_mode');
    if (saved) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [unreadCount] = useState<number>(3); // Placeholder count

  // Synchronize Dark Theme class on Document root
  useEffect(() => {
    localStorage.setItem('demo_dark_mode', String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogin = (email: string) => {
    localStorage.setItem('demo_is_logged_in', 'true');
    localStorage.setItem('demo_user_email', email);
    setIsLoggedIn(true);
    setUserEmail(email);
  };

  const handleLogout = () => {
    localStorage.removeItem('demo_is_logged_in');
    localStorage.removeItem('demo_user_email');
    setIsLoggedIn(false);
    setUserEmail('');
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Protected Route Wrapper
  const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    if (!isLoggedIn) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  // Public Route Wrapper (prevent login view when already authenticated)
  const PublicRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    if (isLoggedIn) {
      return <Navigate to="/dashboard" replace />;
    }
    return children;
  };

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Route */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login onLogin={handleLogin} />
              </PublicRoute>
            }
          />

          {/* Main Dashboard Layout (Protected) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout
                  onLogout={handleLogout}
                  userEmail={userEmail}
                  isDarkMode={isDarkMode}
                  onToggleTheme={toggleTheme}
                  unreadNotificationsCount={unreadCount}
                />
              </ProtectedRoute>
            }
          >
            {/* Index redirects to Dashboard */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            
            {/* Operational Pages */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="categories" element={<Categories />} />
            <Route path="customers" element={<Customers />} />
            <Route path="orders" element={<Orders />} />

            {/* Analytics Pages */}
            <Route path="sales-analytics" element={<SalesAnalytics />} />
            <Route path="product-analytics" element={<ProductAnalytics />} />
            <Route path="customer-behavior" element={<CustomerBehavior />} />
            <Route path="cart-activity" element={<CartActivityPage />} />

            {/* System Pages */}
            <Route path="reports" element={<Reports />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="activity" element={<ActivityLogPage />} />
            <Route path="data-management" element={<DataManagement />} />
            <Route path="settings" element={<SettingsPage />} />
            
            {/* Expanded Features Routes */}
            <Route path="crm" element={<CRM />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="campaigns" element={<Campaigns />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="returns" element={<Returns />} />
            <Route path="revenue-analytics" element={<RevenueAnalytics />} />
            <Route path="cohort-analysis" element={<CohortAnalysis />} />
            <Route path="customer-ltv" element={<CustomerLTV />} />
            <Route path="geo-analytics" element={<GeoAnalytics />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="forecasting-dashboard" element={<ForecastingDashboard />} />
            <Route path="product-variants" element={<ProductVariants />} />
            <Route path="bulk-operations" element={<BulkOperations />} />
            <Route path="global-search" element={<GlobalSearch />} />
            
            {/* Catch-all for inside shell */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Root Wildcard Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
