import React, { useState, useEffect } from 'react';
import { Layers, Play, History } from 'lucide-react';
import { storageService } from '../services/storageService';
import DataTable from '../components/common/DataTable';
import type { Product, Category, BulkOperation } from '../types';

export const BulkOperations: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [history, setHistory] = useState<BulkOperation[]>([]);

  // Bulk parameters state
  const [targetCategory, setTargetCategory] = useState('ALL');
  const [opType, setOpType] = useState<'PRICE_UPDATE' | 'STOCK_UPDATE'>('PRICE_UPDATE');
  const [valueModifier, setValueModifier] = useState(''); // e.g. 10 for +10%, -5 for -5%
  const [modifierType, setModifierType] = useState<'PERCENT' | 'FIXED'>('PERCENT');

  const loadData = () => {
    setProducts(storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || []);
    setCategories(storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || []);
    setHistory(storageService.get<BulkOperation[]>(storageService.KEYS.BULK_OPERATIONS) || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter products matching criteria
  const targetProducts = products.filter(p => targetCategory === 'ALL' || p.category === targetCategory);
  
  const handleExecuteOperation = (e: React.FormEvent) => {
    e.preventDefault();
    const modVal = parseFloat(valueModifier);
    if (isNaN(modVal) || targetProducts.length === 0) return;

    const allProducts = [...products];
    const affectedIds: string[] = [];

    allProducts.forEach((p, idx) => {
      if (targetCategory === 'ALL' || p.category === targetCategory) {
        affectedIds.push(p.productId);
        
        if (opType === 'PRICE_UPDATE') {
          const prevPrice = p.price;
          const nextPrice = modifierType === 'PERCENT'
            ? prevPrice * (1 + modVal / 100)
            : prevPrice + modVal;
          allProducts[idx].price = Math.max(0.01, nextPrice);
        } else {
          // stock level updates
          const prevStock = p.stock;
          const nextStock = modifierType === 'PERCENT'
            ? prevStock * (1 + modVal / 100)
            : prevStock + modVal;
          allProducts[idx].stock = Math.max(0, Math.round(nextStock));
        }
      }
    });

    // Save back to storage
    storageService.set(storageService.KEYS.PRODUCTS, allProducts);

    // Save operation log to history
    const allOps = storageService.get<BulkOperation[]>(storageService.KEYS.BULK_OPERATIONS) || [];
    const newOp: BulkOperation = {
      operationId: storageService.generateId('bulk'),
      type: opType,
      entityType: 'product',
      affectedIds,
      parameters: {
        targetCategory,
        valueModifier: modVal,
        modifierType
      },
      status: 'COMPLETED',
      affectedCount: affectedIds.length,
      createdBy: 'admin@example.com',
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      canRollback: false
    };

    allOps.unshift(newOp);
    storageService.set(storageService.KEYS.BULK_OPERATIONS, allOps);
    
    // Log audit
    storageService.logActivity('BULK_OPERATION', `Executed bulk ${opType} affecting ${affectedIds.length} items`);

    // Reset and reload
    setValueModifier('');
    loadData();
  };

  const columns = [
    { key: 'operationId', header: 'Op ID', sortable: true },
    { key: 'type', header: 'Operation Type', sortable: true },
    { key: 'affectedCount', header: 'Items Updated', sortable: true, render: (row: BulkOperation) => <span>{row.affectedCount} products</span> },
    { key: 'createdAt', header: 'Executed At', sortable: true, render: (row: BulkOperation) => <span>{new Date(row.createdAt).toLocaleString()}</span> },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: BulkOperation) => <span style={{ color: '#10b981', fontWeight: 600 }}>{row.status}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Layers size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Bulk Operations & Adjustments Manager
        </h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.5rem', alignItems: 'start', marginBottom: '1.5rem' }}>
        {/* SETUP BULK ACTION CARD */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Configure Operations</h2>
          <form onSubmit={handleExecuteOperation} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Target Category</label>
              <select
                value={targetCategory}
                onChange={(e) => setTargetCategory(e.target.value)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                }}
              >
                <option value="ALL">All Categories</option>
                {categories.map(c => (
                  <option key={c.categoryId} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Field Operation</label>
                <select
                  value={opType}
                  onChange={(e) => setOpType(e.target.value as any)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                >
                  <option value="PRICE_UPDATE">Adjust Prices</option>
                  <option value="STOCK_UPDATE">Adjust Stocks</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Modification Method</label>
                <select
                  value={modifierType}
                  onChange={(e) => setModifierType(e.target.value as any)}
                  style={{
                    width: '100%', padding: '0.45rem', borderRadius: '6px',
                    border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                    backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                  }}
                >
                  <option value="PERCENT">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount ($/qty)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Value Modifier</label>
              <input
                type="number"
                step="any"
                value={valueModifier}
                onChange={(e) => setValueModifier(e.target.value)}
                placeholder="e.g. 10 for +10%, -5 for -5"
                required
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Dry Run Simulation Details */}
            <div style={{
              backgroundColor: 'var(--bg-main, #f8fafc)', border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '8px', padding: '0.75rem', fontSize: '0.8rem', color: 'var(--text-main, #334155)'
            }}>
              <strong>Execution Target Scope:</strong>
              <div style={{ marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Matching Items:</span>
                <span style={{ fontWeight: 700, color: '#10b981' }}>{targetProducts.length} items</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={targetProducts.length === 0}
              style={{
                backgroundColor: targetProducts.length === 0 ? '#cbd5e1' : '#10b981',
                color: '#ffffff', border: 'none', borderRadius: '8px',
                padding: '0.6rem', fontSize: '0.85rem', fontWeight: 600,
                cursor: targetProducts.length === 0 ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
              }}
            >
              <Play size={15} /> Run Bulk Update
            </button>
          </form>
        </div>

        {/* OPERATIONS AUDIT HISTORY CARD */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <History size={18} color="#10b981" /> Bulk Operations Audit History
          </h2>
          <DataTable
            data={history}
            columns={columns}
            searchPlaceholder="Search operations logs..."
            searchKey="type"
            exportFileName="bulk_operations_audit"
          />
        </div>
      </div>
    </div>
  );
};

export default BulkOperations;
