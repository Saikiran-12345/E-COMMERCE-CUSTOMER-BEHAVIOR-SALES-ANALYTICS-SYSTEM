import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, Star, AlertCircle, ShoppingBag, TrendingUp, Archive } from 'lucide-react';
import { productService } from '../services/productService';
import { storageService } from '../services/storageService';
import type { Product, Category } from '../types';
import { SearchBar } from '../components/common/SearchBar';
import { Pagination } from '../components/common/Pagination';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Modal } from '../components/common/Modal';

export const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Search, Filter & Sort State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedStockFilter, setSelectedStockFilter] = useState('ALL'); // ALL, LOW, OUT
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'stock' | 'sales' | 'createdDate'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Selected Product for CRUD
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formCost, setFormCost] = useState(0);
  const [formStock, setFormStock] = useState(0);
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'DRAFT'>('ACTIVE');
  const [formRating, setFormRating] = useState(5);
  const [formError, setFormError] = useState<string | null>(null);

  // Load Data
  const loadData = () => {
    setProducts(productService.getProducts());
    setCategories(storageService.get<Category[]>(storageService.KEYS.CATEGORIES) || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync Form when editing starts
  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormPrice(product.price);
    setFormCost(product.cost);
    setFormStock(product.stock);
    setFormStatus(product.status);
    setFormRating(product.rating);
    setFormError(null);
    setIsEditModalOpen(true);
  };

  const openDetailModal = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailModalOpen(true);
  };

  const triggerDelete = (product: Product) => {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  // Form Actions
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCategory) {
      setFormError('Product Name and Category are required.');
      return;
    }
    if (formPrice < 0 || formCost < 0 || formStock < 0) {
      setFormError('Price, Cost, and Stock must be positive numbers.');
      return;
    }

    productService.addProduct({
      name: formName,
      category: formCategory,
      price: formPrice,
      cost: formCost,
      stock: formStock,
      status: formStatus,
      rating: formRating,
    });

    loadData();
    setIsAddModalOpen(false);
    resetForm();
  };

  const handleEditProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    if (!formName.trim() || !formCategory) {
      setFormError('Product Name and Category are required.');
      return;
    }
    if (formPrice < 0 || formCost < 0 || formStock < 0) {
      setFormError('Price, Cost, and Stock must be positive numbers.');
      return;
    }

    productService.updateProduct({
      ...selectedProduct,
      name: formName,
      category: formCategory,
      price: formPrice,
      cost: formCost,
      stock: formStock,
      status: formStatus,
      rating: formRating,
    });

    loadData();
    setIsEditModalOpen(false);
    resetForm();
  };

  const handleDeleteConfirm = () => {
    if (selectedProduct) {
      productService.deleteProduct(selectedProduct.productId);
      loadData();
      setIsDeleteOpen(false);
      setSelectedProduct(null);
      // If current page is empty after delete, reduce page number
      const totalFiltered = filteredProducts.length - 1;
      const maxPage = Math.ceil(totalFiltered / itemsPerPage);
      if (currentPage > maxPage && maxPage > 0) {
        setCurrentPage(maxPage);
      }
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormCategory(categories[0]?.name || '');
    setFormPrice(0);
    setFormCost(0);
    setFormStock(0);
    setFormStatus('ACTIVE');
    setFormRating(5);
    setFormError(null);
    setSelectedProduct(null);
  };

  // Filter & Sort Logic
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.productId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || product.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || product.status === selectedStatus;
    
    let matchesStock = true;
    if (selectedStockFilter === 'LOW') {
      matchesStock = product.stock > 0 && product.stock <= 10;
    } else if (selectedStockFilter === 'OUT') {
      matchesStock = product.stock === 0;
    }

    return matchesSearch && matchesCategory && matchesStatus && matchesStock;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === 'price') {
      comparison = a.price - b.price;
    } else if (sortBy === 'stock') {
      comparison = a.stock - b.stock;
    } else if (sortBy === 'sales') {
      comparison = a.totalSales - b.totalSales;
    } else if (sortBy === 'createdDate') {
      comparison = a.createdDate.localeCompare(b.createdDate);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Paginated Products
  const totalItems = sortedProducts.length;
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // KPI Calculations
  const totalCount = products.length;
  const activeCount = products.filter((p) => p.status === 'ACTIVE').length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  const toggleSort = (field: 'name' | 'price' | 'stock' | 'sales' | 'createdDate') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Product Management
        </h1>
        <button
          onClick={() => {
            resetForm();
            setFormCategory(categories[0]?.name || '');
            setIsAddModalOpen(true);
          }}
          style={{
            backgroundColor: '#4f46e5',
            color: '#ffffff',
            border: 'none',
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.9rem',
            boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#4338ca')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#4f46e5')}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Total Products */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.75rem', borderRadius: '10px' }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Products</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {totalCount}
            </h3>
          </div>
        </div>

        {/* Active Products */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Active Listings</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {activeCount}
            </h3>
          </div>
        </div>

        {/* Low Stock Products */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{ backgroundColor: '#ffedd5', color: '#ea580c', padding: '0.75rem', borderRadius: '10px' }}>
            <AlertCircle size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Low Stock (≤10)</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {lowStockCount}
            </h3>
          </div>
        </div>

        {/* Out Of Stock */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          padding: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <div style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: '10px' }}>
            <Archive size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Out of Stock</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>
              {outOfStockCount}
            </h3>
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
        <SearchBar value={searchTerm} onChange={(val) => { setSearchTerm(val); setCurrentPage(1); }} placeholder="Search products..." />

        {/* Category Filter */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <select
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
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
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.name}>
                {cat.name}
              </option>
            ))}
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
            <option value="DRAFT">Draft</option>
          </select>
        </div>

        {/* Stock Filter */}
        <div>
          <select
            value={selectedStockFilter}
            onChange={(e) => { setSelectedStockFilter(e.target.value); setCurrentPage(1); }}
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
            <option value="ALL">All Stock Levels</option>
            <option value="LOW">Low Stock (≤10)</option>
            <option value="OUT">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div
        style={{
          backgroundColor: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px',
          overflowX: 'auto',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)'
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
              <th onClick={() => toggleSort('name')} style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Product Name {sortBy === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)' }}>Category</th>
              <th onClick={() => toggleSort('price')} style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Price {sortBy === 'price' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => toggleSort('stock')} style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Stock {sortBy === 'stock' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)' }}>Rating</th>
              <th onClick={() => toggleSort('sales')} style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Sales/Orders {sortBy === 'sales' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)' }}>Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted, #64748b)', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📦</div>
                  No products found. Add a new product or adjust filters.
                </td>
              </tr>
            ) : (
              paginatedProducts.map((product) => {
                const isLow = product.stock > 0 && product.stock <= 10;
                const isOut = product.stock === 0;

                return (
                  <tr
                    key={product.productId}
                    style={{
                      borderBottom: '1px solid var(--border-color, #e2e8f0)',
                      transition: 'background-color 0.15s'
                    }}
                    className="table-row"
                  >
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>{product.name}</div>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: {product.productId}</span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                      {product.category}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)', fontWeight: '500' }}>
                      ${product.price.toFixed(2)}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>
                      <span
                        style={{
                          fontWeight: '600',
                          color: isOut ? '#dc2626' : isLow ? '#ea580c' : 'var(--text-main, #1e293b)'
                        }}
                      >
                        {product.stock}
                      </span>
                      {isOut && <span style={{ fontSize: '0.7rem', color: '#dc2626', display: 'block' }}>Out of Stock</span>}
                      {isLow && <span style={{ fontSize: '0.7rem', color: '#ea580c', display: 'block' }}>Low Stock</span>}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
                        <Star size={14} fill="#f59e0b" color="#f59e0b" />
                        <span style={{ fontWeight: '500' }}>{product.rating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>
                      <div>{product.totalSales} items sold</div>
                      <div>{product.totalOrders} orders</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <Badge label={product.status} type="general" variant={product.status === 'ACTIVE' ? 'success' : 'neutral'} />
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => openDetailModal(product)}
                          title="View Details"
                          style={{
                            padding: '0.35rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color, #cbd5e1)',
                            background: 'none',
                            color: '#64748b',
                            cursor: 'pointer'
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--btn-ghost-hover, #f1f5f9)')}
                          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEditModal(product)}
                          title="Edit Product"
                          style={{
                            padding: '0.35rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color, #cbd5e1)',
                            background: 'none',
                            color: '#4f46e5',
                            cursor: 'pointer'
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--btn-ghost-hover, #f1f5f9)')}
                          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => triggerDelete(product)}
                          title="Delete Product"
                          style={{
                            padding: '0.35rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color, #cbd5e1)',
                            background: 'none',
                            color: '#ef4444',
                            cursor: 'pointer'
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--btn-ghost-hover, #f1f5f9)')}
                          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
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

      {/* Add Product Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New Product">
        <form onSubmit={handleAddProduct}>
          {formError && (
            <div style={{ color: '#ef4444', padding: '0.5rem', border: '1px solid #fee2e2', backgroundColor: '#fef2f2', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Product Name</label>
            <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Wireless Charger" style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Category</label>
            <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}>
              {categories.map((cat) => (
                <option key={cat.categoryId} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Price ($)</label>
              <input type="number" step="0.01" value={formPrice} onChange={(e) => setFormPrice(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Cost ($)</label>
              <input type="number" step="0.01" value={formCost} onChange={(e) => setFormCost(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Stock Quantity</label>
              <input type="number" value={formStock} onChange={(e) => setFormStock(parseInt(e.target.value, 10) || 0)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Initial Rating (1-5)</label>
              <input type="number" min="1" max="5" step="0.1" value={formRating} onChange={(e) => setFormRating(parseFloat(e.target.value) || 5)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Listing Status</label>
            <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as 'ACTIVE' | 'DRAFT')} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#4f46e5', color: '#ffffff', cursor: 'pointer', fontWeight: '600' }}>Save Product</button>
          </div>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Product details">
        <form onSubmit={handleEditProduct}>
          {formError && (
            <div style={{ color: '#ef4444', padding: '0.5rem', border: '1px solid #fee2e2', backgroundColor: '#fef2f2', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Product Name</label>
            <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Category</label>
            <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}>
              {categories.map((cat) => (
                <option key={cat.categoryId} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Price ($)</label>
              <input type="number" step="0.01" value={formPrice} onChange={(e) => setFormPrice(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Cost ($)</label>
              <input type="number" step="0.01" value={formCost} onChange={(e) => setFormCost(parseFloat(e.target.value) || 0)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Stock Quantity</label>
              <input type="number" value={formStock} onChange={(e) => setFormStock(parseInt(e.target.value, 10) || 0)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Rating</label>
              <input type="number" min="1" max="5" step="0.1" value={formRating} onChange={(e) => setFormRating(parseFloat(e.target.value) || 5)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Listing Status</label>
            <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as 'ACTIVE' | 'DRAFT')} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={() => setIsEditModalOpen(false)} style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#4f46e5', color: '#ffffff', cursor: 'pointer', fontWeight: '600' }}>Save Changes</button>
          </div>
        </form>
      </Modal>

      {/* Product Detail Modal */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title="Product Information">
        {selectedProduct && (
          <div>
            <div style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Product ID: {selectedProduct.productId}</span>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)', margin: '0.2rem 0' }}>{selectedProduct.name}</h2>
              <Badge label={selectedProduct.category} variant="info" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.75rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Retail Price</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>${selectedProduct.price.toFixed(2)}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.75rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Cost of Goods</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>${selectedProduct.cost.toFixed(2)}</div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.75rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Gross Profit Margin</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#16a34a' }}>
                  {selectedProduct.price > 0 
                    ? `${(((selectedProduct.price - selectedProduct.cost) / selectedProduct.price) * 100).toFixed(1)}%`
                    : '0%'}
                </div>
              </div>
              <div style={{ backgroundColor: 'var(--bg-main, #f8fafc)', padding: '0.75rem', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>Current Stock</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '700', color: selectedProduct.stock === 0 ? '#dc2626' : 'var(--text-dark, #0f172a)' }}>
                  {selectedProduct.stock} items
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color, #e2e8f0)', paddingTop: '1rem' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: '700', margin: '0 0 0.5rem', color: 'var(--text-dark, #0f172a)' }}>Performance Stats</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem' }}>
                <div>Total Sales Volume: <strong>{selectedProduct.totalSales} items</strong></div>
                <div>Total Orders Count: <strong>{selectedProduct.totalOrders}</strong></div>
                <div>Revenue Generated: <strong>${(selectedProduct.totalSales * selectedProduct.price).toFixed(2)}</strong></div>
                <div>Product Rating: <strong>{selectedProduct.rating.toFixed(1)} / 5.0</strong></div>
                <div>Created Date: <strong>{selectedProduct.createdDate}</strong></div>
                <div>List Status: <strong>{selectedProduct.status}</strong></div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsDetailModalOpen(false)} style={{ padding: '0.5rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer' }}>Close</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Product"
        message={`Are you sure you want to delete the product "${selectedProduct?.name}"? This action will remove the product and update category counts.`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default Products;
