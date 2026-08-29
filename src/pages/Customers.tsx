import React, { useState, useEffect } from 'react';
import { Eye, Mail, Calendar, User, ShoppingBag, DollarSign, UserCheck } from 'lucide-react';
import { customerService } from '../services/customerService';
import { recommendationService } from '../services/recommendationService';
import { mlService } from '../services/mlService';
import type { Customer, Order } from '../types';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSegment, setSelectedSegment] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'spending' | 'orders' | 'date'>('spending');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal States
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [focusedCustomer, setFocusedCustomer] = useState<Customer | null>(null);
  const [focusedCustomerOrders, setFocusedCustomerOrders] = useState<Order[]>([]);

  const getChurnRisk = (cust: Customer) => {
    const lastDate = cust.lastPurchaseDate ? new Date(cust.lastPurchaseDate) : new Date('2026-08-29');
    const today = new Date('2026-08-29');
    const diffTime = Math.abs(today.getTime() - lastDate.getTime());
    const recencyDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return mlService.getCustomerChurnRisk(cust.customerId, recencyDays, cust.totalOrders);
  };

  const loadData = () => {
    setCustomers(customerService.getCustomers());
  };

  useEffect(() => {
    loadData();
  }, []);

  const openDetailModal = (customer: Customer) => {
    setFocusedCustomer(customer);
    setFocusedCustomerOrders(customerService.getCustomerOrders(customer.customerId));
    setIsDetailOpen(true);
  };

  // Filters & Sort
  const filteredCustomers = customers.filter((cust) => {
    const matchesSearch = cust.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust.customerId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSegment = selectedSegment === 'ALL' || cust.segment === selectedSegment;
    const matchesStatus = selectedStatus === 'ALL' || cust.status === selectedStatus;
    
    return matchesSearch && matchesSegment && matchesStatus;
  });

  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    let comp = 0;
    if (sortBy === 'name') {
      comp = a.name.localeCompare(b.name);
    } else if (sortBy === 'spending') {
      comp = a.totalSpending - b.totalSpending;
    } else if (sortBy === 'orders') {
      comp = a.totalOrders - b.totalOrders;
    } else if (sortBy === 'date') {
      comp = a.registrationDate.localeCompare(b.registrationDate);
    }
    return sortOrder === 'asc' ? comp : -comp;
  });

  // Paginated
  const totalItems = sortedCustomers.length;
  const paginatedCustomers = sortedCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSort = (field: 'name' | 'spending' | 'orders' | 'date') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc'); // Default to descending for numbers
    }
  };

  // KPIs
  const totalCount = customers.length;
  const activeCount = customers.filter((c) => c.status === 'ACTIVE').length;
  const highValueCount = customers.filter((c) => c.segment === 'HIGH_VALUE').length;
  const loyalCount = customers.filter((c) => c.segment === 'LOYAL').length;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Customer Database
        </h1>
      </div>

      {/* KPI Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.75rem', borderRadius: '10px' }}>
            <User size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Accounts</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{totalCount}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <UserCheck size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Active Users</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{activeCount}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#fef3c7', color: '#d97706', padding: '0.75rem', borderRadius: '10px' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>High Value Customers</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{highValueCount}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#9333ea', padding: '0.75rem', borderRadius: '10px' }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Loyal Cohort</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{loyalCount}</h3>
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div
        style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center'
        }}
      >
        <SearchBar value={searchTerm} onChange={(val) => { setSearchTerm(val); setCurrentPage(1); }} placeholder="Search name, email..." />

        {/* Segment Filter */}
        <div>
          <select
            value={selectedSegment}
            onChange={(e) => { setSelectedSegment(e.target.value); setCurrentPage(1); }}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color, #cbd5e1)',
              backgroundColor: 'var(--input-bg, #ffffff)',
              color: 'var(--text-main, #1e293b)',
              outline: 'none',
              fontSize: '0.85rem'
            }}
          >
            <option value="ALL">All Segments</option>
            <option value="NEW">New</option>
            <option value="REGULAR">Regular</option>
            <option value="LOYAL">Loyal</option>
            <option value="HIGH_VALUE">High Value</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color, #cbd5e1)',
              backgroundColor: 'var(--input-bg, #ffffff)',
              color: 'var(--text-main, #1e293b)',
              outline: 'none',
              fontSize: '0.85rem'
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
              <th onClick={() => toggleSort('name')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Customer Name {sortBy === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Email Address</th>
              <th onClick={() => toggleSort('date')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Joined Date {sortBy === 'date' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => toggleSort('orders')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Orders {sortBy === 'orders' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => toggleSort('spending')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Total Spend {sortBy === 'spending' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Segment</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCustomers.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>👥</div>
                  No customers matched your search or filters.
                </td>
              </tr>
            ) : (
              paginatedCustomers.map((cust) => (
                <tr key={cust.customerId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>{cust.name}</div>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: {cust.customerId}</span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                    {cust.email}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                    {cust.registrationDate}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)', fontWeight: '500' }}>
                    {cust.totalOrders}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#16a34a', fontWeight: '600' }}>
                    ${cust.totalSpending.toFixed(2)}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Badge label={cust.segment} type="segment" />
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Badge label={cust.status} variant={cust.status === 'ACTIVE' ? 'success' : 'neutral'} />
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <button
                      onClick={() => openDetailModal(cust)}
                      title="View Details"
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color, #cbd5e1)',
                        backgroundColor: 'var(--card-bg, #ffffff)',
                        color: 'var(--text-main, #475569)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.8rem',
                        fontWeight: '600'
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--btn-ghost-hover, #f1f5f9)')}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'var(--card-bg, #ffffff)')}
                    >
                      <Eye size={14} />
                      Analyze
                    </button>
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

      {/* Customer Detail & Purchase History Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title="Customer Profile Insights" maxWidth="750px">
        {focusedCustomer && (
          <div>
            {/* Header profile block */}
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', borderBottom: '1px solid var(--border-color, #e2e8f0)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
              <div style={{ width: '56px', height: '56px', backgroundColor: '#e0e7ff', color: '#4f46e5', borderRadius: '50%', display: 'flex', alignItems: 'center', fontSize: '1.5rem', fontWeight: 'bold', justifyContent: 'center' }}>
                {focusedCustomer.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>{focusedCustomer.name}</h3>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14} /> {focusedCustomer.email}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={14} /> Registered: {focusedCustomer.registrationDate}</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-end' }}>
                <Badge label={focusedCustomer.segment} type="segment" />
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: {focusedCustomer.customerId}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, #64748b)' }} title="Demo churn prediction based on recency and frequency.">Churn Risk:</span>
                  <Badge 
                    label={getChurnRisk(focusedCustomer)} 
                    variant={
                      getChurnRisk(focusedCustomer) === 'HIGH' ? 'danger' :
                      getChurnRisk(focusedCustomer) === 'MEDIUM' ? 'warning' : 'success'
                    }
                  />
                </div>
              </div>
            </div>

            {/* Metrics cards grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', border: '1px solid var(--border-color, #e2e8f0)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Lifetime Value (LTV)</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#16a34a', marginTop: '0.25rem' }}>${focusedCustomer.totalSpending.toFixed(2)}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', border: '1px solid var(--border-color, #e2e8f0)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Orders Completed</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', marginTop: '0.25rem' }}>{focusedCustomer.totalOrders}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', border: '1px solid var(--border-color, #e2e8f0)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Average Order Value</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', marginTop: '0.25rem' }}>${focusedCustomer.averageOrderValue.toFixed(2)}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', border: '1px solid var(--border-color, #e2e8f0)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Last Purchase Date</span>
                <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', marginTop: '0.45rem' }}>{focusedCustomer.lastPurchaseDate || 'N/A'}</div>
              </div>
            </div>

            {/* Purchase History log */}
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: '700', margin: '0 0 0.75rem', color: 'var(--text-dark, #0f172a)' }}>Purchase Transaction History</h4>
              <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)', position: 'sticky', top: 0 }}>
                      <th style={{ padding: '0.65rem 1rem' }}>Order ID</th>
                      <th style={{ padding: '0.65rem 1rem' }}>Date</th>
                      <th style={{ padding: '0.65rem 1rem' }}>Items Purchased</th>
                      <th style={{ padding: '0.65rem 1rem' }}>Payment</th>
                      <th style={{ padding: '0.65rem 1rem' }}>Status</th>
                      <th style={{ padding: '0.65rem 1rem', textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {focusedCustomerOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>No orders placed by this customer.</td>
                      </tr>
                    ) : (
                      focusedCustomerOrders.map((order) => (
                        <tr key={order.orderId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                          <td style={{ padding: '0.65rem 1rem', fontWeight: '600' }}>{order.orderId}</td>
                          <td style={{ padding: '0.65rem 1rem' }}>{order.orderDate}</td>
                          <td style={{ padding: '0.65rem 1rem' }}>
                            <div style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {order.items.map((it) => `${it.name} (${it.quantity}x)`).join(', ')}
                            </div>
                          </td>
                          <td style={{ padding: '0.65rem 1rem' }}>
                            <Badge label={order.paymentStatus} type="payment" />
                          </td>
                          <td style={{ padding: '0.65rem 1rem' }}>
                            <Badge label={order.orderStatus} type="status" />
                          </td>
                          <td style={{ padding: '0.65rem 1rem', textAlign: 'right', fontWeight: '600' }}>${order.totalAmount.toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recommendations Section */}
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color, #e2e8f0)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: '700', margin: '0 0 0.75rem', color: 'var(--text-dark, #0f172a)' }}>
                System Product Recommendations
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {recommendationService.getRecommendationsForCustomer(focusedCustomer.customerId).map((rec, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.75rem 1rem',
                      backgroundColor: 'var(--bg-main, #f8fafc)',
                      border: '1px solid var(--border-color, #e2e8f0)',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      lineHeight: '1.4',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ fontWeight: '700', color: 'var(--text-dark, #0f172a)', marginBottom: '0.25rem' }}>
                      {rec.name}
                    </div>
                    <div style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.75rem' }}>
                      {rec.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsDetailOpen(false)} style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}>Close Profile</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Customers;
