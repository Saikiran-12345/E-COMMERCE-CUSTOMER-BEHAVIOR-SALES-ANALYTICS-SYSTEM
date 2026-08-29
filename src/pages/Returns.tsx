import React, { useState, useEffect } from 'react';
import { RefreshCcw, DollarSign, Tag, Award, ClipboardList, CheckCircle } from 'lucide-react';
import { returnService } from '../services/returnService';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import type { ReturnRequest } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export const Returns: React.FC = () => {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [metrics, setMetrics] = useState<any>(null);

  const loadData = () => {
    setReturns(returnService.getReturns());
    setMetrics(returnService.getReturnMetrics());
  };

  useEffect(() => { loadData(); }, []);

  const handleAction = (returnId: string, status: ReturnRequest['status']) => {
    returnService.updateReturnStatus(returnId, status);
    loadData();
  };

  const columns = [
    { key: 'returnId', header: 'Return ID', sortable: true },
    { key: 'orderId', header: 'Order ID', sortable: true },
    { key: 'customerName', header: 'Customer', sortable: true },
    { key: 'productName', header: 'Product Name', sortable: true },
    {
      key: 'quantity',
      header: 'Qty',
      sortable: true
    },
    {
      key: 'refundAmount',
      header: 'Refund Due',
      sortable: true,
      render: (row: ReturnRequest) => <span>${row.refundAmount.toFixed(2)}</span>
    },
    { key: 'reason', header: 'Reason', sortable: true },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: ReturnRequest) => {
        let variant: 'warning' | 'info' | 'success' | 'danger' = 'warning';
        if (row.status === 'APPROVED') variant = 'info';
        if (row.status === 'RECEIVED') variant = 'warning';
        if (row.status === 'REFUNDED') variant = 'success';
        if (row.status === 'REJECTED') variant = 'danger';
        return <StatusBadge label={row.status} variant={variant} />;
      }
    },
    {
      key: 'actions',
      header: 'Operations',
      render: (row: ReturnRequest) => (
        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
          {row.status === 'REQUESTED' && (
            <>
              <button
                onClick={() => handleAction(row.returnId, 'APPROVED')}
                style={{
                  backgroundColor: '#3b82f6', color: '#fff', border: 'none',
                  borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer'
                }}
              >
                Approve
              </button>
              <button
                onClick={() => handleAction(row.returnId, 'REJECTED')}
                style={{
                  backgroundColor: '#ef4444', color: '#fff', border: 'none',
                  borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer'
                }}
              >
                Reject
              </button>
            </>
          )}
          {row.status === 'APPROVED' && (
            <button
              onClick={() => handleAction(row.returnId, 'RECEIVED')}
              style={{
                backgroundColor: '#f59e0b', color: '#fff', border: 'none',
                borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer'
              }}
            >
              Mark Received (Restock)
            </button>
          )}
          {row.status === 'RECEIVED' && (
            <button
              onClick={() => handleAction(row.returnId, 'REFUNDED')}
              style={{
                backgroundColor: '#10b981', color: '#fff', border: 'none',
                borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer'
              }}
            >
              Issue Refund
            </button>
          )}
        </div>
      )
    }
  ];

  // Reasons chart configuration
  const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#a855f7', '#6b7280'];
  const chartData = metrics ? Object.entries(metrics.reasonsMap).map(([key, val]) => ({
    name: key.replace('_', ' '),
    value: val
  })) : [];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <RefreshCcw size={26} color="#4f46e5" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Returns & Reverse Logistics
        </h1>
      </div>

      {/* KPI METRIC CARDS */}
      {metrics && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem', marginBottom: '1.5rem'
        }}>
          {[
            { title: 'Total Return Requests', value: metrics.totalRequests, icon: <ClipboardList size={20} color="#4f46e5" /> },
            { title: 'Total Refunded Outflow', value: `$${metrics.refundedTotal.toFixed(2)}`, icon: <DollarSign size={20} color="#ef4444" /> },
            { title: 'Restocking Fee Yield', value: `$${metrics.restockingFees.toFixed(2)}`, icon: <CheckCircle size={20} color="#10b981" /> },
            { title: 'Overall Return Rate', value: `${metrics.overallReturnRate.toFixed(2)}%`, icon: <Tag size={20} color="#f59e0b" /> }
          ].map((card, idx) => (
            <div key={idx} style={{
              backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted, #64748b)', fontWeight: 500 }}>{card.title}</span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, margin: '0.2rem 0 0 0' }}>{card.value}</h3>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.5rem', borderRadius: '50%' }}>
                {card.icon}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* GRID LAYOUT SECTION */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start', marginBottom: '1.5rem' }}>
        
        {/* Returns workflow table */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Customer Return Requests</h2>
          <DataTable
            data={returns}
            columns={columns}
            searchPlaceholder="Search return requests..."
            searchKey="customerName"
            exportFileName="customer_returns_report"
          />
        </div>

        {/* Breakdown charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Reason breakdown */}
          <div style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1.25rem', textAlign: 'center'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', textAlign: 'left' }}>Return Reason Share</h2>
            <div style={{ width: '100%', height: '220px' }}>
              {chartData.length === 0 ? (
                <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.85rem', margin: '2rem 0' }}>No returns to chart.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} fill="#8884d8" labelLine={false}>
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend layout="horizontal" align="center" verticalAlign="bottom" wrapperStyle={{ fontSize: '0.68rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Top returned items */}
          {metrics && (
            <div style={{
              backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '12px', padding: '1.25rem'
            }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Award size={18} color="#4f46e5" /> Top Return Drivers
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {metrics.topReturnedProducts.map((p: any, idx: number) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>{p.name}</span>
                    <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.1rem 0.4rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>
                      {p.count} units
                    </span>
                  </div>
                ))}
                {metrics.topReturnedProducts.length === 0 && (
                  <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '0.8rem' }}>No return listings recorded.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Returns;
