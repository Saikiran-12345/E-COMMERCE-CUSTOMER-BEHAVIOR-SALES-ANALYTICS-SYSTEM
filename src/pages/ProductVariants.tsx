import React, { useState, useEffect } from 'react';
import { Layers, Plus, LayoutGrid } from 'lucide-react';
import { storageService } from '../services/storageService';
import type { Product, ProductVariant } from '../types';

export const ProductVariants: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  // Variant addition form state
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('');
  const [sku, setSku] = useState('');

  const loadData = () => {
    const prodList = storageService.get<Product[]>(storageService.KEYS.PRODUCTS) || [];
    setProducts(prodList);
    if (prodList.length > 0) {
      setSelectedProductId(prodList[0].productId);
    }
    setVariants(storageService.get<ProductVariant[]>(storageService.KEYS.PRODUCT_VARIANTS) || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter variants for active product
  const activeVariants = variants.filter(v => v.productId === selectedProductId);
  const activeProduct = products.find(p => p.productId === selectedProductId);

  const handleAddVariant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !price || !stock) return;

    const allVariants = storageService.get<ProductVariant[]>(storageService.KEYS.PRODUCT_VARIANTS) || [];
    const newVariant: ProductVariant = {
      variantId: storageService.generateId('var'),
      productId: selectedProductId,
      attributes: {
        size: size || undefined,
        color: color || undefined
      },
      sku: sku || `SKU-${Date.now().toString().slice(-6)}`,
      price: parseFloat(price) || 0,
      cost: parseFloat(cost) || 0,
      stock: parseInt(stock) || 0,
      totalSales: 0,
      status: 'ACTIVE'
    };

    allVariants.push(newVariant);
    storageService.set(storageService.KEYS.PRODUCT_VARIANTS, allVariants);
    setVariants(allVariants);

    // Reset form
    setSize('');
    setColor('');
    setPrice('');
    setCost('');
    setStock('');
    setSku('');

    storageService.logActivity('CREATE_VARIANT', `Added new variant ${newVariant.sku} to product ${selectedProductId}`);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={26} color="#4f46e5" />
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
            Product Option Variants
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted, #64748b)' }}>Product Context:</label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border-color, #cbd5e1)',
              fontSize: '0.875rem',
              fontWeight: 500,
              backgroundColor: 'var(--card-bg, #ffffff)',
              color: 'var(--text-main, #334155)'
            }}
          >
            {products.map(p => (
              <option key={p.productId} value={p.productId}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {activeProduct && (
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* VARIANTS MATRIX TABLE */}
          <div style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1.25rem'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <LayoutGrid size={18} color="#4f46e5" /> Option Matrix for "{activeProduct.name}"
            </h2>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>SKU</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Size</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Color</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Retail Price</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>Unit Cost</th>
                    <th style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>In Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {activeVariants.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                        No options variants recorded for this product yet.
                      </td>
                    </tr>
                  ) : (
                    activeVariants.map(v => (
                      <tr key={v.variantId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-dark, #0f172a)' }}>{v.sku}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>{v.attributes.size || 'N/A'}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>{v.attributes.color || 'N/A'}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>${v.price.toFixed(2)}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>${v.cost.toFixed(2)}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <span style={{ fontWeight: 600, color: v.stock <= 5 ? '#ef4444' : 'inherit' }}>{v.stock} units</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ADD VARIANT PANEL */}
          <div style={{
            backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: '12px', padding: '1.25rem'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Configure Variant</h2>
            <form onSubmit={handleAddVariant} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Custom SKU</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. MON-32-BLACK"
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
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Size Option</label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="e.g. XL, 10.5"
                    style={{
                      width: '100%', padding: '0.45rem', borderRadius: '6px',
                      border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                      backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Color Option</label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="e.g. Charcoal"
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
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Price ($)</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder={activeProduct.price.toString()}
                    required
                    style={{
                      width: '100%', padding: '0.45rem', borderRadius: '6px',
                      border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                      backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Cost ($)</label>
                  <input
                    type="number"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    placeholder={activeProduct.cost.toString()}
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
                <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Variant Stock Qty</label>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="e.g. 50"
                  required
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
                  backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '8px',
                  padding: '0.6rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                  marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                }}
              >
                <Plus size={16} /> Save Option Variant
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductVariants;
