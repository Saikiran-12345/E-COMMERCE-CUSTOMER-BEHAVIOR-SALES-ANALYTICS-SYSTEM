import React, { useState, useEffect } from 'react';
import { ShoppingCart, TrendingUp, AlertTriangle, Play, ClipboardList, PlusCircle } from 'lucide-react';
import { cartService } from '../services/cartService';
import { productService } from '../services/productService';
import { customerService } from '../services/customerService';
import type { CartActivity, CartActivityType, Product, Customer } from '../types';
import { Pagination } from '../components/common/Pagination';
import { Badge } from '../components/common/Badge';

export const CartActivityPage: React.FC = () => {
  const [activities, setActivities] = useState<CartActivity[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState(cartService.calculateMetrics());

  // Filter State
  const [activityTypeFilter, setActivityTypeFilter] = useState('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Simulator Form State
  const [simCustomer, setSimCustomer] = useState('');
  const [simProduct, setSimProduct] = useState('');
  const [simAction, setSimAction] = useState<CartActivityType>('VIEW');
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  const loadData = () => {
    const list = cartService.getActivities();
    setActivities(list);
    setProducts(productService.getProducts().filter((p) => p.status === 'ACTIVE'));
    setCustomers(customerService.getCustomers().filter((c) => c.status === 'ACTIVE'));
    setMetrics(cartService.calculateMetrics());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Autofill first elements in simulator dropdowns when loaded
  useEffect(() => {
    if (customers.length > 0 && !simCustomer) {
      setSimCustomer(customers[0].customerId);
    }
    if (products.length > 0 && !simProduct) {
      setSimProduct(products[0].productId);
    }
  }, [customers, products]);

  // Simulate Event Action
  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    setSimFeedback(null);

    const customerObj = customers.find((c) => c.customerId === simCustomer);
    const productObj = products.find((p) => p.productId === simProduct);

    if (!customerObj || !productObj) {
      setSimFeedback('Please select a valid customer and product.');
      return;
    }

    // Determine cart value
    let value = 0;
    if (simAction === 'ADD_TO_CART' || simAction === 'PURCHASE' || simAction === 'ABANDON') {
      value = productObj.price;
    }

    cartService.addActivity({
      customerId: customerObj.customerId,
      customerName: customerObj.name,
      productId: productObj.productId,
      productName: productObj.name,
      activityType: simAction,
      cartValue: value
    });

    setSimFeedback(`Simulated "${simAction}" event successfully!`);
    loadData();
    setCurrentPage(1); // Reset table to page 1 to see the new item
    
    // Clear feedback after 3 seconds
    setTimeout(() => {
      setSimFeedback(null);
    }, 3000);
  };

  // Filter Logic
  const filteredActivities = activities.filter((act) => {
    return activityTypeFilter === 'ALL' || act.activityType === activityTypeFilter;
  });

  // Paginated activities
  const totalItems = filteredActivities.length;
  const paginatedActivities = filteredActivities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatTimestamp = (isoString: string) => {
    const d = new Date(isoString);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Shopping Cart Activity & Funnel Analysis
        </h1>
      </div>

      {/* KPI metrics row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2.5rem'
      }}>
        {/* Add-to-cart rate */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.75rem', borderRadius: '10px' }}>
            <ShoppingCart size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Add-to-Cart Rate</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {metrics.addToCartRate.toFixed(1)}%
            </h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #94a3b8)' }}>Add Carts / Views</span>
          </div>
        </div>

        {/* Cart Abandonment rate */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{
            backgroundColor: metrics.abandonmentRate > 50 ? '#fee2e2' : '#ffedd5',
            color: metrics.abandonmentRate > 50 ? '#ef4444' : '#ea580c',
            padding: '0.75rem',
            borderRadius: '10px'
          }}>
            {metrics.abandonmentRate > 50 ? <AlertTriangle size={22} /> : <TrendingUp size={22} />}
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Cart Abandonment</span>
            <h3 style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              margin: '0.2rem 0 0',
              color: metrics.abandonmentRate > 50 ? '#ef4444' : 'var(--text-dark, #0f172a)'
            }}>
              {metrics.abandonmentRate.toFixed(1)}%
            </h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #94a3b8)' }}>Abandonments / Add Carts</span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Conversion Rate</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {metrics.conversionRate.toFixed(1)}%
            </h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #94a3b8)' }}>Purchases / Total Views</span>
          </div>
        </div>

        {/* Average Cart Value */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#9333ea', padding: '0.75rem', borderRadius: '10px' }}>
            <ShoppingCart size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Avg Cart Value</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              ${metrics.averageCartValue.toFixed(2)}
            </h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #94a3b8)' }}>Avg of item prices</span>
          </div>
        </div>
      </div>

      {/* Simulator and Table row layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="grid-layout-cart">
        {/* Simulator Dashboard tool */}
        <div
          style={{
            backgroundColor: 'var(--card-bg, #ffffff)',
            border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px',
            padding: '1.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <PlusCircle size={20} color="#4f46e5" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0, color: 'var(--text-dark, #0f172a)' }}>
              Simulate Live Shopping Cart Activity
            </h3>
          </div>

          <form onSubmit={handleSimulate} style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
            {/* Customer select */}
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.4rem' }}>Select Customer</label>
              <select
                value={simCustomer}
                onChange={(e) => setSimCustomer(e.target.value)}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--input-bg, #ffffff)', color: 'var(--text-main, #1e293b)' }}
              >
                {customers.map((c) => (
                  <option key={c.customerId} value={c.customerId}>{c.name} ({c.email})</option>
                ))}
              </select>
            </div>

            {/* Product select */}
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.4rem' }}>Select Product</label>
              <select
                value={simProduct}
                onChange={(e) => setSimProduct(e.target.value)}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--input-bg, #ffffff)', color: 'var(--text-main, #1e293b)' }}
              >
                {products.map((p) => (
                  <option key={p.productId} value={p.productId}>{p.name} (${p.price.toFixed(2)})</option>
                ))}
              </select>
            </div>

            {/* Action Type */}
            <div style={{ flex: '1 1 150px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.4rem' }}>Trigger Action</label>
              <select
                value={simAction}
                onChange={(e) => setSimAction(e.target.value as CartActivityType)}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--input-bg, #ffffff)', color: 'var(--text-main, #1e293b)' }}
              >
                <option value="VIEW">Product View</option>
                <option value="ADD_TO_CART">Add to Cart</option>
                <option value="REMOVE_FROM_CART">Remove from Cart</option>
                <option value="ABANDON">Abandon Cart</option>
                <option value="PURCHASE">Complete Purchase</option>
              </select>
            </div>

            {/* Submit */}
            <div>
              <button
                type="submit"
                style={{
                  backgroundColor: '#4f46e5',
                  color: '#ffffff',
                  border: 'none',
                  padding: '0.6rem 1.5rem',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
                  transition: 'background-color 0.2s',
                  height: '38px'
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#4338ca')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#4f46e5')}
              >
                <Play size={16} />
                Fire Event
              </button>
            </div>
          </form>

          {simFeedback && (
            <div
              style={{
                marginTop: '1rem',
                fontSize: '0.85rem',
                color: '#166534',
                backgroundColor: '#dcfce7',
                padding: '0.5rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid #bbf7d0',
                display: 'inline-block'
              }}
            >
              {simFeedback}
            </div>
          )}
        </div>

        {/* Activity logs list */}
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ClipboardList size={20} color="#4f46e5" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0, color: 'var(--text-dark, #0f172a)' }}>
                Activity Stream Log
              </h3>
            </div>

            {/* Filter select */}
            <div>
              <select
                value={activityTypeFilter}
                onChange={(e) => { setActivityTypeFilter(e.target.value); setCurrentPage(1); }}
                style={{
                  padding: '0.45rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  backgroundColor: 'var(--input-bg, #ffffff)',
                  color: 'var(--text-main, #1e293b)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="ALL">All Actions</option>
                <option value="VIEW">Views</option>
                <option value="ADD_TO_CART">Add to Carts</option>
                <option value="REMOVE_FROM_CART">Remove from Carts</option>
                <option value="ABANDON">Abandonments</option>
                <option value="PURCHASE">Purchases</option>
              </select>
            </div>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #cbd5e1)' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Event ID</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Timestamp</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Customer</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Product Involved</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Action Type</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Event Value</th>
                </tr>
              </thead>
              <tbody>
                {paginatedActivities.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>No events recorded for this category filter.</td>
                  </tr>
                ) : (
                  paginatedActivities.map((act) => (
                    <tr key={act.activityId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: '600' }}>{act.activityId}</td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted, #64748b)' }}>{formatTimestamp(act.timestamp)}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontWeight: '600' }}>{act.customerName}</div>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>ID: {act.customerId}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <div>{act.productName}</div>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>ID: {act.productId}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <Badge label={act.activityType} variant={
                          act.activityType === 'PURCHASE' ? 'success' :
                          act.activityType === 'ADD_TO_CART' ? 'info' :
                          act.activityType === 'ABANDON' ? 'danger' :
                          act.activityType === 'REMOVE_FROM_CART' ? 'orange' : 'neutral'
                        } />
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: '600', color: act.cartValue > 0 ? '#16a34a' : 'inherit' }}>
                        {act.cartValue > 0 ? `$${act.cartValue.toFixed(2)}` : '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default CartActivityPage;
