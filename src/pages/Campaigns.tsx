import React, { useState, useEffect } from 'react';
import { Megaphone, DollarSign, Eye, Award } from 'lucide-react';
import { campaignService } from '../services/campaignService';
import DataTable from '../components/common/DataTable';
import type { Campaign, CampaignType, TargetSegment } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState<CampaignType>('EMAIL');
  const [targetSegment, setTargetSegment] = useState<TargetSegment>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [description, setDescription] = useState('');

  const loadData = () => {
    setCampaigns(campaignService.getCampaigns());
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    campaignService.addCampaign({
      name,
      type,
      status: 'DRAFT',
      targetSegment,
      startDate: startDate || new Date().toISOString().slice(0, 10),
      endDate: endDate || new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
      budget: parseFloat(budget) || 1000,
      couponCode: couponCode || undefined,
      description,
      createdBy: 'admin@example.com'
    });

    setName('');
    setBudget('');
    setCouponCode('');
    setDescription('');
    loadData();
  };

  const handleDeleteCampaign = (campaignId: string) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      campaignService.deleteCampaign(campaignId);
      loadData();
    }
  };

  const columns = [
    { key: 'name', header: 'Campaign Name', sortable: true },
    { key: 'type', header: 'Type', sortable: true },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: Campaign) => {
        let color = '#64748b'; // gray
        if (row.status === 'ACTIVE') color = '#10b981'; // green
        if (row.status === 'PAUSED') color = '#f59e0b'; // orange
        if (row.status === 'COMPLETED') color = '#10b981'; // blue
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
    { key: 'targetSegment', header: 'Target Tier', sortable: true },
    {
      key: 'budget',
      header: 'Budget',
      sortable: true,
      render: (row: Campaign) => <span>${row.budget.toLocaleString()}</span>
    },
    {
      key: 'actualSpend',
      header: 'Spend',
      sortable: true,
      render: (row: Campaign) => <span>${row.actualSpend.toLocaleString()}</span>
    },
    {
      key: 'revenueAttributed',
      header: 'Revenue',
      sortable: true,
      render: (row: Campaign) => <span style={{ fontWeight: 600, color: '#10b981' }}>${row.revenueAttributed.toLocaleString()}</span>
    },
    {
      key: 'roi',
      header: 'ROI',
      sortable: true,
      render: (row: Campaign) => {
        const { roi } = campaignService.calculateMetrics(row);
        const isPos = roi >= 0;
        return (
          <span style={{ color: isPos ? '#10b981' : '#ef4444', fontWeight: 600 }}>
            {isPos ? '+' : ''}{roi.toFixed(1)}%
          </span>
        );
      }
    }
  ];

  // Aggregate Totals
  const totalBudget = campaigns.reduce((acc, c) => acc + c.budget, 0);
  const totalSpend = campaigns.reduce((acc, c) => acc + c.actualSpend, 0);
  const totalRevenue = campaigns.reduce((acc, c) => acc + c.revenueAttributed, 0);
  const avgROI = totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0;

  // Chart data formatting
  const chartData = campaigns.map(c => ({
    name: c.name.slice(0, 15) + (c.name.length > 15 ? '...' : ''),
    Budget: c.budget,
    Spend: c.actualSpend,
    Revenue: c.revenueAttributed
  })).slice(0, 6);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Megaphone size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Marketing Campaign Performance
        </h1>
      </div>

      {/* KPI METRIC TILES */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '1.5rem'
      }}>
        {[
          { title: 'Total Assigned Budget', value: `$${totalBudget.toLocaleString()}`, icon: <DollarSign size={20} color="#10b981" /> },
          { title: 'Total Actual Spend', value: `$${totalSpend.toLocaleString()}`, icon: <Eye size={20} color="#6b7280" /> },
          { title: 'Total Attributed Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: <Award size={20} color="#10b981" /> },
          { title: 'Average Campaigns ROI', value: `${avgROI >= 0 ? '+' : ''}${avgROI.toFixed(1)}%`, icon: <Megaphone size={20} color="#f59e0b" /> }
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

      {/* GRID COLUMN SECTION */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'start' }}>
        
        {/* Table of campaigns */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Campaign Tracking Registry</h2>
          <DataTable
            data={campaigns}
            columns={columns}
            searchPlaceholder="Search marketing campaign registry..."
            searchKey="name"
            actions={{
              onDelete: (row) => handleDeleteCampaign(row.campaignId)
            }}
            exportFileName="marketing_campaigns_report"
          />
        </div>

        {/* Campaign Creation Drawer Form */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Create Campaign</h2>
          <form onSubmit={handleCreateCampaign} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Campaign Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Black Friday Launch"
                required
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as CampaignType)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                >
                  <option value="EMAIL">Email</option>
                  <option value="SMS">SMS</option>
                  <option value="SOCIAL">Social</option>
                  <option value="PUSH">Push App</option>
                  <option value="AFFILIATE">Affiliate</option>
                </select>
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
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Budget ($)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 5000"
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Promo Code</label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. BFRIDAY"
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
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Details Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe campaign goals..."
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
              Launch Draft Campaign
            </button>
          </form>
        </div>
      </div>

      {/* COMPARISON CHART */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem'
      }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0' }}>Attributed Financial Outcomes</h2>
        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" stroke="var(--text-muted, #94a3b8)" />
              <YAxis stroke="var(--text-muted, #94a3b8)" />
              <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              <Legend />
              <Bar dataKey="Budget" fill="#6b7280" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Spend" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Campaigns;
