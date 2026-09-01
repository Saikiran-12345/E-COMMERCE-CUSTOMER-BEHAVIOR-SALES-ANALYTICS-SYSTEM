import React, { useState, useEffect } from 'react';
import { Package, TrendingUp, DollarSign, AlertTriangle, ListFilter, Plus, BarChart } from 'lucide-react';
import { storageService } from '../services/storageService';
import { inventoryService } from '../services/inventoryService';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import type { Product, InventoryItem } from '../types';
import { ResponsiveContainer, BarChart as RechartBarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [abcData, setAbcData] = useState<InventoryItem[]>([]);
  const [valuation, setValuation] = useState<any>(null);
  
  // Adjust stock form state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustType, setAdjustType] = useState<'RESTOCK' | 'ADJUSTMENT' | 'DAMAGE'>('RESTOCK');
  const [adjustReason, setAdjustReason] = useState('');

  const loadData = () => {
    const prodList = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    setProducts(prodList);
    setAbcData(inventoryService.getABCAnalysis());
    setValuation(inventoryService.getInventoryValuation());
    if (prodList.length > 0) {
      setSelectedProductId(prodList[0].productId);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdjustStock = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(adjustQty);
    if (isNaN(qty) || qty === 0 || !selectedProductId) return;

    // Negate value for damage adjustments if inputted as positive
    const finalQty = (adjustType === 'DAMAGE' && qty > 0) ? -qty : qty;

    inventoryService.logStockMovement(
      selectedProductId,
      adjustType,
      finalQty,
      adjustReason || `${adjustType} manually logged by admin`
    );

    setAdjustQty('');
    setAdjustReason('');
    loadData();
  };

  const columns = [
    { key: 'productName', header: 'Product Name', sortable: true },
    { key: 'category', header: 'Category', sortable: true },
    {
      key: 'currentStock',
      header: 'Stock Level',
      sortable: true,
      render: (row: InventoryItem) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 600 }}>{row.currentStock}</span>
          <div style={{
            width: '60px', height: '6px', borderRadius: '3px',
            backgroundColor: 'var(--bg-main, #f1f5f9)', overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min((row.currentStock / (row.reorderPoint * 3)) * 100, 100)}%`,
              backgroundColor: row.currentStock <= row.reorderPoint ? '#ef4444' : '#10b981'
            }} />
          </div>
        </div>
      )
    },
    {
      key: 'reorderPoint',
      header: 'Reorder Min',
      sortable: true,
      render: (row: InventoryItem) => <span>{row.reorderPoint}</span>
    },
    {
      key: 'unitCost',
      header: 'Unit Cost',
      sortable: true,
      render: (row: InventoryItem) => <span>${row.unitCost.toFixed(2)}</span>
    },
    {
      key: 'totalValue',
      header: 'Total Value',
      sortable: true,
      render: (row: InventoryItem) => <span style={{ fontWeight: 600 }}>${row.totalValue.toFixed(2)}</span>
    },
    {
      key: 'abcClass',
      header: 'ABC Tier',
      sortable: true,
      render: (row: InventoryItem) => {
        let variant: 'success' | 'warning' | 'info' = 'success';
        if (row.abcClass === 'B') variant = 'warning';
        if (row.abcClass === 'C') variant = 'info';
        return <StatusBadge label={`Class ${row.abcClass}`} variant={variant} />;
      }
    },
    {
      key: 'daysOfSupply',
      header: 'Supply Days',
      sortable: true,
      render: (row: InventoryItem) => {
        const d = row.daysOfSupply;
        if (d === 999) return <span style={{ color: 'var(--text-muted, #94a3b8)' }}>No sales</span>;
        return (
          <span style={{ color: d <= 15 ? '#ef4444' : 'inherit', fontWeight: d <= 15 ? 700 : 400 }}>
            {d} days {d <= 15 ? '⚠' : ''}
          </span>
        );
      }
    }
  ];

  // Grouped cost valuation by category for bar chart
  const chartData = abcData.reduce((acc: any[], item) => {
    const existing = acc.find(c => c.name === item.category);
    if (existing) {
      existing.costVal += item.totalValue;
      existing.retailVal += item.currentStock * (products.find(p => p.productId === item.productId)?.price || 0);
    } else {
      acc.push({
        name: item.category,
        costVal: item.totalValue,
        retailVal: item.currentStock * (products.find(p => p.productId === item.productId)?.price || 0)
      });
    }
    return acc;
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Package size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Inventory Management & ABC Valuation
        </h1>
      </div>

      {/* VALUATION KPI CARDS */}
      {valuation && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem', marginBottom: '1.5rem'
        }}>
          {[
            { title: 'Total Stock Valuation (Cost)', value: `$${valuation.totalCostValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: <DollarSign size={20} color="#10b981" /> },
            { title: 'Potential Retail Value', value: `$${valuation.totalRetailValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: <TrendingUp size={20} color="#10b981" /> },
            { title: 'Potential Profit margin', value: `$${valuation.potentialProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: <BarChart size={20} color="#f59e0b" /> },
            { title: 'Total Qty in Warehouse', value: valuation.totalItems.toLocaleString(), icon: <Package size={20} color="#6b7280" /> }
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

      {/* GRID SECTION */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '1.5rem', marginBottom: '1.5rem', alignItems: 'start' }}>
        
        {/* Inventory Table Card */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ListFilter size={18} color="#10b981" /> Stock Distribution List
          </h2>
          <DataTable
            data={abcData}
            columns={columns}
            searchPlaceholder="Search warehouse products..."
            searchKey="productName"
            exportFileName="inventory_abc_report"
          />
        </div>

        {/* Stock Adjust Form Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1.25rem'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Plus size={18} color="#10b981" /> Stock Adjustment
            </h2>
            <form onSubmit={handleAdjustStock} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Select Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                >
                  {products.map(p => (
                    <option key={p.productId} value={p.productId}>{p.name} ({p.stock} left)</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Type</label>
                  <select
                    value={adjustType}
                    onChange={(e) => setAdjustType(e.target.value as any)}
                    style={{
                      width: '100%', padding: '0.45rem', borderRadius: '6px',
                      border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                      backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                    }}
                  >
                    <option value="RESTOCK">Restock (+)</option>
                    <option value="ADJUSTMENT">Adjustment (+/-)</option>
                    <option value="DAMAGE">Damaged (-)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Quantity</label>
                  <input
                    type="number"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(e.target.value)}
                    placeholder="e.g. 20"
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

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Reason / Log</label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Purchase order PO-001 delivery"
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px',
                  padding: '0.55rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                  marginTop: '0.5rem'
                }}
              >
                Apply Warehouse Log
              </button>
            </form>
          </div>

          {/* Alert panel for critical items */}
          <div style={{
            backgroundColor: '#fff5f5', border: '1px solid #fee2e2', borderRadius: '12px', padding: '1rem 1.25rem'
          }}>
            <h3 style={{ fontSize: '0.9rem', color: '#e53e3e', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700 }}>
              <AlertTriangle size={16} /> Critical Alert Items
            </h3>
            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.8rem', color: '#c53030', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {abcData.filter(i => i.currentStock <= i.reorderPoint).slice(0, 4).map(item => (
                <li key={item.productId}>
                  <strong>{item.productName}</strong> is down to {item.currentStock} units (min: {item.reorderPoint})
                </li>
              ))}
              {abcData.filter(i => i.currentStock <= i.reorderPoint).length === 0 && (
                <li style={{ listStyle: 'none', paddingLeft: 0, color: '#2f855a' }}>✓ All stock levels are healthy!</li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* CHART VALUE BY CATEGORY */}
      <div style={{
        backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
        borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem'
      }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <BarChart size={18} color="#10b981" /> Inventory Value Distribution by Category
        </h2>
        <div style={{ width: '100%', height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <RechartBarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" stroke="var(--text-muted, #94a3b8)" />
              <YAxis stroke="var(--text-muted, #94a3b8)" />
              <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
              <Legend />
              <Bar dataKey="costVal" name="Total Cost Value" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="retailVal" name="Total Retail Value" fill="#10b981" radius={[4, 4, 0, 0]} />
            </RechartBarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
