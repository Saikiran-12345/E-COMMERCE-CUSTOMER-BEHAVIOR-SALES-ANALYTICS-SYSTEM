import React, { useState, useEffect } from 'react';
import { Eye, DollarSign, Calendar, ArrowRight, ClipboardList } from 'lucide-react';
import { orderService } from '../services/orderService';
import type { Order, OrderStatus, PaymentStatus } from '../types';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderStatus, setSelectedOrderStatus] = useState('ALL');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'id'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Detail Modal
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [focusedOrder, setFocusedOrder] = useState<Order | null>(null);

  const loadData = () => {
    setOrders(orderService.getOrders());
  };

  useEffect(() => {
    loadData();
  }, []);

  const openDetailModal = (order: Order) => {
    setFocusedOrder(order);
    setIsDetailOpen(true);
  };

  const handleUpdateOrderStatus = (status: OrderStatus) => {
    if (!focusedOrder) return;
    try {
      const updated = orderService.updateOrderStatus(focusedOrder.orderId, status);
      setFocusedOrder({ ...updated });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePaymentStatus = (status: PaymentStatus) => {
    if (!focusedOrder) return;
    try {
      const updated = orderService.updatePaymentStatus(focusedOrder.orderId, status);
      setFocusedOrder({ ...updated });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter & Sort Logic
  const filteredOrders = orders.filter((o) => {
    const matchesSearch = o.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOrderStatus = selectedOrderStatus === 'ALL' || o.orderStatus === selectedOrderStatus;
    const matchesPaymentStatus = selectedPaymentStatus === 'ALL' || o.paymentStatus === selectedPaymentStatus;

    return matchesSearch && matchesOrderStatus && matchesPaymentStatus;
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    let comp = 0;
    if (sortBy === 'id') {
      comp = a.orderId.localeCompare(b.orderId);
    } else if (sortBy === 'amount') {
      comp = a.totalAmount - b.totalAmount;
    } else if (sortBy === 'date') {
      comp = a.orderDate.localeCompare(b.orderDate);
    }
    return sortOrder === 'asc' ? comp : -comp;
  });

  // Paginated
  const totalItems = sortedOrders.length;
  const paginatedOrders = sortedOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSort = (field: 'date' | 'amount' | 'id') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // KPIs
  const totalCount = orders.length;
  const totalValue = orders.reduce((sum, o) => sum + (o.orderStatus !== 'CANCELLED' ? o.totalAmount : 0), 0);
  const pendingCount = orders.filter((o) => o.orderStatus === 'PENDING').length;
  const processingCount = orders.filter((o) => o.orderStatus === 'PROCESSING' || o.orderStatus === 'CONFIRMED').length;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Order Management
        </h1>
      </div>

      {/* KPI Stats Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.75rem', borderRadius: '10px' }}>
            <ClipboardList size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Orders</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{totalCount}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Gross Bookings</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>${totalValue.toFixed(2)}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#fef3c7', color: '#d97706', padding: '0.75rem', borderRadius: '10px' }}>
            <Calendar size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Pending Orders</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{pendingCount}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#9333ea', padding: '0.75rem', borderRadius: '10px' }}>
            <ArrowRight size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>In Processing</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{processingCount}</h3>
          </div>
        </div>
      </div>

      {/* Filters bar */}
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
        <SearchBar value={searchTerm} onChange={(val) => { setSearchTerm(val); setCurrentPage(1); }} placeholder="Search order ID, customer name..." />

        <div>
          <select
            value={selectedOrderStatus}
            onChange={(e) => { setSelectedOrderStatus(e.target.value); setCurrentPage(1); }}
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
            <option value="ALL">All Order Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="RETURNED">Returned</option>
          </select>
        </div>

        <div>
          <select
            value={selectedPaymentStatus}
            onChange={(e) => { setSelectedPaymentStatus(e.target.value); setCurrentPage(1); }}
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
            <option value="ALL">All Payment Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
              <th onClick={() => toggleSort('id')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Order ID {sortBy === 'id' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Customer Name</th>
              <th onClick={() => toggleSort('date')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Order Date {sortBy === 'date' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Items Count</th>
              <th onClick={() => toggleSort('amount')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Total Amount {sortBy === 'amount' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Payment Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Order Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📄</div>
                  No orders found.
                </td>
              </tr>
            ) : (
              paginatedOrders.map((order) => {
                const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
                return (
                  <tr key={order.orderId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                    <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>
                      {order.orderId}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                      {order.customerName}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                      {order.orderDate}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                      {totalQuantity} items
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-dark, #0f172a)', fontWeight: '600' }}>
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <Badge label={order.paymentStatus} type="payment" />
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <Badge label={order.orderStatus} type="status" />
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        onClick={() => openDetailModal(order)}
                        title="Manage Order"
                        style={{
                          padding: '0.35rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color, #cbd5e1)',
                          backgroundColor: 'var(--card-bg, #ffffff)',
                          color: '#4f46e5',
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
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })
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

      {/* Order Details & Admin Modification Modal */}
      <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={`Manage Order: ${focusedOrder?.orderId}`} maxWidth="650px">
        {focusedOrder && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color, #e2e8f0)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Customer Account</span>
                <div style={{ fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>{focusedOrder.customerName}</div>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: {focusedOrder.customerId}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Order Date</span>
                <div style={{ fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>{focusedOrder.orderDate}</div>
              </div>
            </div>

            {/* Adjust Statuses */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', backgroundColor: 'var(--bg-main, #f8fafc)', padding: '1rem', borderRadius: '8px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.4rem', color: 'var(--text-dark, #334155)' }}>Order Status</label>
                <select
                  value={focusedOrder.orderStatus}
                  onChange={(e) => handleUpdateOrderStatus(e.target.value as OrderStatus)}
                  style={{
                    width: '100%',
                    padding: '0.45rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)',
                    fontSize: '0.85rem'
                  }}
                >
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="RETURNED">Returned</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', marginBottom: '0.4rem', color: 'var(--text-dark, #334155)' }}>Payment Status</label>
                <select
                  value={focusedOrder.paymentStatus}
                  onChange={(e) => handleUpdatePaymentStatus(e.target.value as PaymentStatus)}
                  style={{
                    width: '100%',
                    padding: '0.45rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)',
                    fontSize: '0.85rem'
                  }}
                >
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
            </div>

            {/* Items list */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: '700', margin: '0 0 0.5rem', color: 'var(--text-dark, #0f172a)' }}>Order Items</h4>
              <div style={{ border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #cbd5e1)' }}>
                      <th style={{ padding: '0.5rem 1rem' }}>Product Name</th>
                      <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Price</th>
                      <th style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>Qty</th>
                      <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {focusedOrder.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                        <td style={{ padding: '0.5rem 1rem', fontWeight: '500' }}>
                          {item.name}
                          <span style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8' }}>ID: {item.productId}</span>
                        </td>
                        <td style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>${item.price.toFixed(2)}</td>
                        <td style={{ padding: '0.5rem 1rem', textAlign: 'center' }}>{item.quantity}</td>
                        <td style={{ padding: '0.5rem 1rem', textAlign: 'right', fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Totals */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem', borderTop: '1px solid var(--border-color, #e2e8f0)', paddingTop: '1rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Subtotal: <strong>${focusedOrder.totalAmount.toFixed(2)}</strong></div>
              <div style={{ fontSize: '1rem', color: 'var(--text-dark, #0f172a)', fontWeight: '700', marginTop: '0.25rem' }}>Grand Total: <strong>${focusedOrder.totalAmount.toFixed(2)}</strong></div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsDetailOpen(false)} style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}>Close Details</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Orders;
