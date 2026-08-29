import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Folder, DollarSign, TrendingUp, AlertCircle } from 'lucide-react';
import { categoryService } from '../services/categoryService';
import type { Category } from '../types';
import { SearchBar } from '../components/common/SearchBar';
import { Badge } from '../components/common/Badge';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Modal } from '../components/common/Modal';

export const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'products' | 'sales' | 'revenue'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Focus Category
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formStatus, setFormStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const loadData = () => {
    setCategories(categoryService.getCategories());
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setFormName('');
    setFormDesc('');
    setFormStatus('ACTIVE');
    setFormError(null);
    setSelectedProduct(null);
  };

  const setSelectedProduct = (cat: Category | null) => {
    setSelectedCategory(cat);
  };

  const openEditModal = (cat: Category) => {
    setSelectedCategory(cat);
    setFormName(cat.name);
    setFormDesc(cat.description);
    setFormStatus(cat.status);
    setFormError(null);
    setIsEditOpen(true);
  };

  const triggerDelete = (cat: Category) => {
    setSelectedCategory(cat);
    setIsDeleteOpen(true);
  };

  // Form Actions
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMessage(null);
    
    if (!formName.trim()) {
      setFormError('Category name is required.');
      return;
    }

    categoryService.addCategory({
      name: formName.trim(),
      description: formDesc.trim(),
      status: formStatus
    });

    loadData();
    setIsAddOpen(false);
    resetForm();
    setFeedbackMessage({ type: 'success', text: 'Category created successfully!' });
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMessage(null);
    if (!selectedCategory) return;

    if (!formName.trim()) {
      setFormError('Category name is required.');
      return;
    }

    categoryService.updateCategory({
      ...selectedCategory,
      name: formName.trim(),
      description: formDesc.trim(),
      status: formStatus
    });

    loadData();
    setIsEditOpen(false);
    resetForm();
    setFeedbackMessage({ type: 'success', text: 'Category updated successfully!' });
  };

  const handleDeleteConfirm = () => {
    if (selectedCategory) {
      setFeedbackMessage(null);
      const result = categoryService.deleteCategory(selectedCategory.categoryId);
      if (result.success) {
        setFeedbackMessage({ type: 'success', text: result.message });
        loadData();
      } else {
        setFeedbackMessage({ type: 'error', text: result.message });
      }
      setIsDeleteOpen(false);
      setSelectedCategory(null);
    }
  };

  // Filter & Sort
  const filteredCategories = categories.filter((cat) => {
    const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cat.categoryId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || cat.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedCategories = [...filteredCategories].sort((a, b) => {
    let comp = 0;
    if (sortBy === 'name') {
      comp = a.name.localeCompare(b.name);
    } else if (sortBy === 'products') {
      comp = a.productCount - b.productCount;
    } else if (sortBy === 'sales') {
      comp = a.sales - b.sales;
    } else if (sortBy === 'revenue') {
      comp = a.revenue - b.revenue;
    }
    return sortOrder === 'asc' ? comp : -comp;
  });

  const toggleSort = (field: 'name' | 'products' | 'sales' | 'revenue') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Stats
  const totalCount = categories.length;
  const totalRevenue = categories.reduce((sum, c) => sum + c.revenue, 0);
  const totalSales = categories.reduce((sum, c) => sum + c.sales, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Category Management
        </h1>
        <button
          onClick={() => {
            resetForm();
            setIsAddOpen(true);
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
          Create Category
        </button>
      </div>

      {/* Feedback banner */}
      {feedbackMessage && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            fontSize: '0.85rem',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: feedbackMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
            border: feedbackMessage.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca',
            color: feedbackMessage.type === 'success' ? '#166534' : '#991b1b'
          }}
        >
          <AlertCircle size={16} />
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* KPI Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', padding: '0.75rem', borderRadius: '10px' }}>
            <Folder size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Categories</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{totalCount}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '10px' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Accumulated Revenue</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>${totalRevenue.toFixed(2)}</h3>
          </div>
        </div>

        <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ backgroundColor: '#ffedd5', color: '#ea580c', padding: '0.75rem', borderRadius: '10px' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', fontWeight: '500' }}>Total Units Sold</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', margin: '0.2rem 0 0', color: 'var(--text-dark, #0f172a)' }}>{totalSales} units</h3>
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
          gap: '1rem',
          alignItems: 'center'
        }}
      >
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search categories..." />

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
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

      {/* Categories Table */}
      <div style={{ backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '12px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color, #cbd5e1)', backgroundColor: 'var(--bg-main, #f8fafc)' }}>
              <th onClick={() => toggleSort('name')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Category Name {sortBy === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Description</th>
              <th onClick={() => toggleSort('products')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Products Count {sortBy === 'products' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => toggleSort('sales')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Sales Volume {sortBy === 'sales' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th onClick={() => toggleSort('revenue')} style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', cursor: 'pointer' }}>
                Revenue {sortBy === 'revenue' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
              </th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)' }}>Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', color: 'var(--text-muted, #64748b)', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedCategories.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted, #64748b)' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📁</div>
                  No categories found.
                </td>
              </tr>
            ) : (
              sortedCategories.map((cat) => (
                <tr key={cat.categoryId} style={{ borderBottom: '1px solid var(--border-color, #e2e8f0)' }}>
                  <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-dark, #0f172a)' }}>
                    <div>{cat.name}</div>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'normal' }}>ID: {cat.categoryId}</span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-muted, #64748b)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat.description}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)', fontWeight: '500' }}>
                    {cat.productCount} items
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-main, #334155)' }}>
                    {cat.sales} units
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#16a34a', fontWeight: '600' }}>
                    ${cat.revenue.toFixed(2)}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Badge label={cat.status} variant={cat.status === 'ACTIVE' ? 'success' : 'neutral'} />
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => openEditModal(cat)}
                        title="Edit Details"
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
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => triggerDelete(cat)}
                        title="Delete Category"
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
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Category">
        <form onSubmit={handleAdd}>
          {formError && (
            <div style={{ color: '#ef4444', padding: '0.5rem', backgroundColor: '#fef2f2', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Category Name</label>
            <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Footwear" style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Description</label>
            <textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="Write brief category description..." style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box', minHeight: '80px', fontFamily: 'inherit' }} />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Status</label>
            <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as 'ACTIVE' | 'INACTIVE')} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={() => setIsAddOpen(false)} style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#4f46e5', color: '#ffffff', cursor: 'pointer', fontWeight: '600' }}>Save Category</button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Category details">
        <form onSubmit={handleEdit}>
          {formError && (
            <div style={{ color: '#ef4444', padding: '0.5rem', backgroundColor: '#fef2f2', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Category Name</label>
            <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Description</label>
            <textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box', minHeight: '80px', fontFamily: 'inherit' }} />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.4rem' }}>Status</label>
            <select value={formStatus} onChange={(e) => setFormStatus(e.target.value as 'ACTIVE' | 'INACTIVE')} style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', boxSizing: 'border-box' }}>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" onClick={() => setIsEditOpen(false)} style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: '1px solid var(--border-color, #cbd5e1)', background: 'none', cursor: 'pointer' }}>Cancel</button>
            <button type="submit" style={{ padding: '0.55rem 1.2rem', borderRadius: '6px', border: 'none', backgroundColor: '#4f46e5', color: '#ffffff', cursor: 'pointer', fontWeight: '600' }}>Save Changes</button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Category"
        message={`Are you sure you want to delete the category "${selectedCategory?.name}"? Category deletion will be blocked if any active products are assigned to it.`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </div>
  );
};

export default Categories;
