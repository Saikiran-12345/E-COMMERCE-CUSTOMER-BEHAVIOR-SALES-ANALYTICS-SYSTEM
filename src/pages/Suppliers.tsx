import React, { useState, useEffect } from 'react';
import { Truck, FileText, ClipboardList } from 'lucide-react';
import { supplierService } from '../services/supplierService';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import type { Supplier, PurchaseOrder } from '../types';

export const Suppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);

  // Supplier Form State
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [leadTime, setLeadTime] = useState('');
  const [terms, setTerms] = useState('Net 30');

  // Purchase Order Form State
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  const [poTotal, setPoTotal] = useState('');

  const loadData = () => {
    setSuppliers(supplierService.getSuppliers());
    setPurchaseOrders(supplierService.getPurchaseOrders());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    supplierService.addSupplier({
      name,
      contactPerson: contact,
      email,
      phone,
      address: 'Industrial Ave',
      city,
      country,
      status: 'ACTIVE',
      leadTimeDays: parseInt(leadTime) || 7,
      paymentTerms: terms,
      priceCompetitiveness: 80,
      categories: ['General']
    });

    setName('');
    setContact('');
    setEmail('');
    setPhone('');
    setCity('');
    setCountry('');
    setLeadTime('');
    loadData();
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const total = parseFloat(poTotal);
    if (!selectedSupplierId || isNaN(total)) return;

    const supplier = suppliers.find(s => s.supplierId === selectedSupplierId);
    if (!supplier) return;

    supplierService.createPurchaseOrder({
      supplierId: selectedSupplierId,
      supplierName: supplier.name,
      items: [
        {
          productId: 'prod-001',
          productName: 'Restock Hardware Items',
          quantity: 50,
          unitCost: total / 50,
          totalCost: total
        }
      ],
      totalAmount: total,
      expectedDeliveryDate: new Date(Date.now() + 86400000 * supplier.leadTimeDays).toISOString()
    });

    setPoTotal('');
    loadData();
  };

  const handlePOReceive = (poId: string) => {
    supplierService.updatePOStatus(poId, 'RECEIVED');
    loadData();
  };

  const supplierColumns = [
    { key: 'name', header: 'Supplier Name', sortable: true },
    { key: 'contactPerson', header: 'Contact', sortable: true },
    { key: 'city', header: 'City', sortable: true },
    {
      key: 'reliabilityScore',
      header: 'Reliability',
      sortable: true,
      render: (row: Supplier) => (
        <span style={{ fontWeight: 600, color: row.reliabilityScore >= 90 ? '#10b981' : '#f59e0b' }}>
          {row.reliabilityScore}%
        </span>
      )
    },
    {
      key: 'leadTimeDays',
      header: 'Lead Time',
      sortable: true,
      render: (row: Supplier) => <span>{row.leadTimeDays} days</span>
    },
    {
      key: 'totalAmountOrdered',
      header: 'Order Value',
      sortable: true,
      render: (row: Supplier) => <span>${row.totalAmountOrdered.toLocaleString()}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: Supplier) => {
        let variant: 'success' | 'danger' | 'neutral' = 'success';
        if (row.status === 'INACTIVE') variant = 'neutral';
        if (row.status === 'BLACKLISTED') variant = 'danger';
        return <StatusBadge label={row.status} variant={variant} />;
      }
    }
  ];

  const poColumns = [
    { key: 'poId', header: 'PO ID', sortable: true },
    { key: 'supplierName', header: 'Supplier', sortable: true },
    {
      key: 'totalAmount',
      header: 'Order Total',
      sortable: true,
      render: (row: PurchaseOrder) => <span style={{ fontWeight: 600 }}>${row.totalAmount.toFixed(2)}</span>
    },
    {
      key: 'expectedDeliveryDate',
      header: 'Expected Delivery',
      sortable: true,
      render: (row: PurchaseOrder) => <span>{new Date(row.expectedDeliveryDate).toLocaleDateString()}</span>
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row: PurchaseOrder) => {
        let variant: 'warning' | 'info' | 'success' = 'warning';
        if (row.status === 'SENT') variant = 'info';
        if (row.status === 'RECEIVED') variant = 'success';
        return <StatusBadge label={row.status} variant={variant} />;
      }
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: PurchaseOrder) => (
        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
          {row.status === 'DRAFT' && (
            <button
              onClick={() => {
                supplierService.updatePOStatus(row.poId, 'SENT');
                loadData();
              }}
              style={{
                backgroundColor: '#10b981', color: '#fff', border: 'none',
                borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer'
              }}
            >
              Send PO
            </button>
          )}
          {row.status === 'SENT' && (
            <button
              onClick={() => handlePOReceive(row.poId)}
              style={{
                backgroundColor: '#10b981', color: '#fff', border: 'none',
                borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', cursor: 'pointer'
              }}
            >
              Mark Received
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <Truck size={26} color="#10b981" />
        <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-dark, #0f172a)' }}>
          Supplier Relations & Purchase Orders (PO)
        </h1>
      </div>

      {/* SUPPLIERS DIRECTORY GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', marginBottom: '2rem', alignItems: 'start' }}>
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ClipboardList size={18} color="#10b981" /> Partner Supplier Registry
          </h2>
          <DataTable
            data={suppliers}
            columns={supplierColumns}
            searchPlaceholder="Search active partners..."
            searchKey="name"
            exportFileName="supplier_relations_report"
          />
        </div>

        {/* Add Supplier Form */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Register Supplier</h2>
          <form onSubmit={handleAddSupplier} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="Supplier Business Name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{
                width: '100%', padding: '0.45rem', borderRadius: '6px',
                border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                boxSizing: 'border-box'
              }}
            />
            <input
              type="text"
              placeholder="Contact Person name..."
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              style={{
                width: '100%', padding: '0.45rem', borderRadius: '6px',
                border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                boxSizing: 'border-box'
              }}
            />
            <input
              type="email"
              placeholder="Supplier Email ID..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%', padding: '0.45rem', borderRadius: '6px',
                border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <input
                type="text"
                placeholder="City..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                  boxSizing: 'border-box'
                }}
              />
              <input
                type="text"
                placeholder="Country..."
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <input
                type="number"
                placeholder="Lead Time Days..."
                value={leadTime}
                onChange={(e) => setLeadTime(e.target.value)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)',
                  boxSizing: 'border-box'
                }}
              />
              <select
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                }}
              >
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
                <option value="Net 60">Net 60</option>
              </select>
            </div>
            <button
              type="submit"
              style={{
                backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px',
                padding: '0.6rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                marginTop: '0.5rem'
              }}
            >
              Add Partner
            </button>
          </form>
        </div>
      </div>

      {/* PURCHASE ORDERS GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1.3fr', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileText size={18} color="#10b981" /> Purchase Order Ledger
          </h2>
          <DataTable
            data={purchaseOrders}
            columns={poColumns}
            searchPlaceholder="Search PO registry..."
            searchKey="supplierName"
            exportFileName="purchase_orders_report"
          />
        </div>

        {/* PO Creation Form */}
        <div style={{
          backgroundColor: 'var(--card-bg, #ffffff)', border: '1px solid var(--border-color, #e2e8f0)',
          borderRadius: '12px', padding: '1.25rem'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Request Purchase Order</h2>
          <form onSubmit={handleCreatePO} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Select Supplier</label>
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                style={{
                  width: '100%', padding: '0.45rem', borderRadius: '6px',
                  border: '1px solid var(--border-color, #cbd5e1)', fontSize: '0.85rem',
                  backgroundColor: 'var(--card-bg, #ffffff)', color: 'var(--text-main, #334155)'
                }}
              >
                <option value="">Choose Supplier...</option>
                {suppliers.filter(s => s.status === 'ACTIVE').map(s => (
                  <option key={s.supplierId} value={s.supplierId}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>PO Value ($)</label>
              <input
                type="number"
                value={poTotal}
                onChange={(e) => setPoTotal(e.target.value)}
                placeholder="e.g. 5000"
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
                backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '8px',
                padding: '0.6rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                marginTop: '0.5rem'
              }}
            >
              Draft Purchase Order
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Suppliers;
