import React, { useState, useEffect } from 'react';
import { Tag, Key, DollarSign, RefreshCw } from 'lucide-react';
import { couponService } from '../services/couponService';
import DataTable from '../components/common/DataTable';
import type { Coupon, CouponType, TargetSegment } from '../types';

export const Coupons: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);

  // Form State
  const [code, setCode] = useState('');
  const [type, setType] = useState<CouponType>('PERCENTAGE');
  const [value, setValue] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [maxUsage, setMaxUsage] = useState('');
  const [startDate, setStartDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [targetSegment, setTargetSegment] = useState<TargetSegment>('ALL');
  const [description, setDescription] = useState('');

  const loadData = () => {
    setCoupons(couponService.getCoupons());
  };

  useEffect(() => { loadData(); }, []);

  const handleGenerateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(result);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !value) return;

    couponService.addCoupon({
      code: code.toUpperCase().trim(),
      type,
      value: parseFloat(value),
      minimumOrderValue: parseFloat(minOrder) || 0,
      maxUsageCount: parseInt(maxUsage) || 1000,
      applicableCategories: [],
      startDate: startDate || new Date().toISOString().slice(0, 10),
      expiryDate: expiryDate || new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10),
      status: 'ACTIVE',
      description,
      targetSegment
    });

    setCode('');
    setValue('');
    setMinOrder('');
    setMaxUsage('');
    setDescription('');
    loadData();
  };

  const handleDeleteCoupon = (couponId: string) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      couponService.deleteCoupon(couponId);
      loadData();
    }
  };

  const columns = [
    { key: 'code', header: 'Coupon Code', sortable: true, render: (row: Coupon) => <strong style={{ color: '#10b981' }}>{row.code}</strong> },
    { key: 'type', header: 'Discount Type', sortable: true },
    {
      key: 'value',
      header: 'Value',
      sortable: true,
      render: (row: Coupon) => <span>{row.type === 'PERCENTAGE' ? `${row.value}%` : `$${row.value}`}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: Coupon) => {
        let color = '#ef4444'; // expired/disabled red
        if (row.status === 'ACTIVE') color = '#10b981'; // green
        if (row.status === 'SCHEDULED') color = '#f59e0b'; // orange
        return (
          <span style={{
            backgroundColor: color + '20', color, padding: '0.15rem 0.5rem',
            borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700
          }}>
            {row.status}
          </span>
        );
      }
    },
    {
      key: 'usage',
      header: 'Redemptions',
      sortable: true,
      render: (row: Coupon) => <span>{row.currentUsageCount} / {row.maxUsageCount}</span>
    },
    {
      key: 'totalDiscountGiven',
      header: 'Discount Costs',
      sortable: true,
      render: (row: Coupon) => <span>${row.totalDiscountGiven.toFixed(2)}</span>
    },
    {
      key: 'totalRevenueGenerated',
      header: 'Sales Yield',
      sortable: true,
      render: (row: Coupon) => <span style={{ fontWeight: 600, color: '#10b981' }}>${row.totalRevenueGenerated.toFixed(2)}</span>
    }
  ];

  // Aggregated metric summaries
  const totalDiscount = coupons.reduce((acc, c) => acc + c.totalDiscountGiven, 0);
  const totalRevenue = coupons.reduce((acc, c) => acc + c.totalRevenueGenerated, 0);
  const activeCount = coupons.filter(c => c.status === 'ACTIVE').length;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Tag size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Coupon & Promotion Incentives
        </h1>
      </div>

      {/* KPI METRIC TILES */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '1.5rem'
      }}>
        {[
          { title: 'Active Promotional Codes', value: activeCount, icon: <Key size={20} color="#10b981" /> },
          { title: 'Discount Budget Given', value: `$${totalDiscount.toFixed(2)}`, icon: <DollarSign size={20} color="#ef4444" /> },
          { title: 'Attributed Coupon Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: <DollarSign size={20} color="#10b981" /> },
          { title: 'Total Redemptions Logged', value: coupons.reduce((acc, c) => acc + c.currentUsageCount, 0).toLocaleString(), icon: <Tag size={20} color="#f59e0b" /> }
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

      {/* GRID LAYOUT SECTION */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* Table list card */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Promotional Catalog Inventory</h2>
          <DataTable
            data={coupons}
            columns={columns}
            searchPlaceholder="Search active promo codes..."
            searchKey="code"
            actions={{
              onDelete: (row) => handleDeleteCoupon(row.couponId)
            }}
            exportFileName="promotional_coupons_report"
          />
        </div>

        {/* Creator panel form card */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Create Coupon</h2>
          <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Promo Code</label>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. FLASH30"
                  required
                  style={{
                    flex: 1, padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={handleGenerateCode}
                  style={{
                    backgroundColor: 'var(--bg-main, #f1f5f9)', border: '1px solid var(--border-color, #cbd5e1)',
                    borderRadius: '6px', padding: '0.45rem', cursor: 'pointer', display: 'flex', alignItems: 'center'
                  }}
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as CouponType)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED_AMOUNT">Fixed cash ($)</option>
                  <option value="FREE_SHIPPING">Free Shipping</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Val / Percent</label>
                <input
                  type="number"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. 15"
                  required
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Min Order ($)</label>
                <input
                  type="number"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  placeholder="e.g. 50"
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Max Redeem</label>
                <input
                  type="number"
                  value={maxUsage}
                  onChange={(e) => setMaxUsage(e.target.value)}
                  placeholder="e.g. 500"
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Expiry Date</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Target Tier</label>
              <select
                value={targetSegment}
                onChange={(e) => setTargetSegment(e.target.value as TargetSegment)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                }}
              >
                <option value="ALL">All Tiers</option>
                <option value="NEW">New Accounts</option>
                <option value="LOYAL">Loyal Users</option>
                <option value="HIGH_VALUE">High Value VIP</option>
                <option value="INACTIVE">Re-Engagement</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Terms Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details about active promotional terms..."
                rows={3}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                  boxSizing: 'border-box', resize: 'vertical'
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px',
                padding: '0.6rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                marginTop: '0.5rem'
              }}
            >
              Generate Incentive Code
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Coupons;
