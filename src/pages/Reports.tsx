import React, { useState } from 'react';
import { FileText, Printer, CheckSquare, Square } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';

export const Reports: React.FC = () => {
  const [sections, setSections] = useState({
    kpis: true,
    sales: true,
    products: true,
    customers: true
  });

  const kpis = analyticsService.getKPIs();
  const categoryData = analyticsService.getCategoryPerformance();
  const topProducts = analyticsService.getTopProducts().slice(0, 5);
  const segmentData = analyticsService.getCustomerSegmentBreakdown();
  
  const handleToggle = (key: keyof typeof sections) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="reports-page-container">
      {/* Settings control panel - hidden during print */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)',
        border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px',
        padding: '1.5rem',
        marginBottom: '2rem',
        textAlign: 'left'
      }} className="no-print">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} color="#4f46e5" />
              Configure Executive Sales Report
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)', margin: '0.25rem 0 0' }}>
              Choose which information metrics to compile in the printable document.
            </p>
          </div>
          <button
            onClick={handlePrint}
            style={{
              backgroundColor: '#4f46e5',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '0.6rem 1.2rem',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <Printer size={16} />
            Print / Export PDF
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500' }}>
            <span onClick={() => handleToggle('kpis')}>
              {sections.kpis ? <CheckSquare size={18} color="#4f46e5" /> : <Square size={18} />}
            </span>
            Include KPI Summary Metrics
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500' }}>
            <span onClick={() => handleToggle('sales')}>
              {sections.sales ? <CheckSquare size={18} color="#4f46e5" /> : <Square size={18} />}
            </span>
            Include Sales by Category
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500' }}>
            <span onClick={() => handleToggle('products')}>
              {sections.products ? <CheckSquare size={18} color="#4f46e5" /> : <Square size={18} />}
            </span>
            Include Top-Selling Products
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500' }}>
            <span onClick={() => handleToggle('customers')}>
              {sections.customers ? <CheckSquare size={18} color="#4f46e5" /> : <Square size={18} />}
            </span>
            Include Customer Cohort Segmentation
          </label>
        </div>
      </div>

      {/* Printable compiled document sheet */}
      <div style={{
        backgroundColor: '#ffffff',
        color: '#0f172a',
        border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px',
        padding: '2.5rem',
        textAlign: 'left',
        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
      }} className="printable-document">
        
        {/* Document Header */}
        <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              EXECUTIVE SALES REPORT
            </h1>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              Compiled dynamically on: {new Date().toLocaleDateString()}
            </p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.8rem', color: '#64748b' }}>
            <strong>Store Analytics Engine v1.0</strong><br />
            Internal Management Data
          </div>
        </div>

        {/* Section 1: KPIs */}
        {sections.kpis && (
          <div style={{ marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              1. Business KPI Overview
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
              <div style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>TOTAL REVENUE</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', marginTop: '0.25rem', color: '#16a34a' }}>${kpis.totalRevenue.toFixed(2)}</div>
              </div>
              <div style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>COMPLETED ORDERS</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', marginTop: '0.25rem' }}>{kpis.totalOrders}</div>
              </div>
              <div style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>AVG ORDER VALUE</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', marginTop: '0.25rem' }}>${kpis.averageOrderValue.toFixed(2)}</div>
              </div>
              <div style={{ border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>CONVERSION RATE</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', marginTop: '0.25rem' }}>{kpis.conversionRate.toFixed(1)}%</div>
              </div>
            </div>
          </div>
        )}

        {/* Section 2: Category Breakdown */}
        {sections.sales && (
          <div style={{ marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              2. Sales Performance by Category
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', fontWeight: '700' }}>
                  <th style={{ padding: '0.5rem' }}>Category Name</th>
                  <th style={{ padding: '0.5rem', textAlign: 'center' }}>Total Sales (Qty)</th>
                  <th style={{ padding: '0.5rem', textAlign: 'right' }}>Total Revenue ($)</th>
                </tr>
              </thead>
              <tbody>
                {categoryData.map((cat, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.6rem 0.5rem', fontWeight: '600' }}>{cat.category}</td>
                    <td style={{ padding: '0.6rem 0.5rem', textAlign: 'center' }}>{cat.sales} items</td>
                    <td style={{ padding: '0.6rem 0.5rem', textAlign: 'right', fontWeight: '600' }}>${cat.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Section 3: Top Products */}
        {sections.products && (
          <div style={{ marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              3. Top 5 Performing Products
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', fontWeight: '700' }}>
                  <th style={{ padding: '0.5rem' }}>Product Title</th>
                  <th style={{ padding: '0.5rem' }}>Category</th>
                  <th style={{ padding: '0.5rem', textAlign: 'center' }}>Sales Quantity</th>
                  <th style={{ padding: '0.5rem', textAlign: 'right' }}>Cumulative Income</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((prod, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.6rem 0.5rem', fontWeight: '600' }}>{prod.name}</td>
                    <td style={{ padding: '0.6rem 0.5rem' }}>{prod.category}</td>
                    <td style={{ padding: '0.6rem 0.5rem', textAlign: 'center' }}>{prod.sales}</td>
                    <td style={{ padding: '0.6rem 0.5rem', textAlign: 'right', fontWeight: '600', color: '#16a34a' }}>${prod.revenue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Section 4: Customer Cohorts */}
        {sections.customers && (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              4. Customer Segmentation Distribution
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', fontWeight: '700' }}>
                  <th style={{ padding: '0.5rem' }}>RFM Segment</th>
                  <th style={{ padding: '0.5rem', textAlign: 'center' }}>Cohort Count</th>
                  <th style={{ padding: '0.5rem', textAlign: 'right' }}>Distribution Share</th>
                </tr>
              </thead>
              <tbody>
                {segmentData.map((seg, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.6rem 0.5rem', fontWeight: '600' }}>{seg.name}</td>
                    <td style={{ padding: '0.6rem 0.5rem', textAlign: 'center' }}>{seg.value} accounts</td>
                    <td style={{ padding: '0.6rem 0.5rem', textAlign: 'right', fontWeight: '600' }}>{seg.percentage.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Print Disclaimer */}
        <div style={{ marginTop: '3rem', paddingTop: '1rem', borderTop: '1px solid #cbd5e1', fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center' }}>
          This is an automatically generated document compiled from local state. Confidential - For Internal Use Only.
        </div>
      </div>

      {/* Print-specific style tag injected locally */}
      <style>{`
        @media print {
          body {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          .no-print {
            display: none !important;
          }
          .sidebar-container, .navbar-container {
            display: none !important;
          }
          .main-content-layout {
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
          }
          .printable-document {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Reports;
