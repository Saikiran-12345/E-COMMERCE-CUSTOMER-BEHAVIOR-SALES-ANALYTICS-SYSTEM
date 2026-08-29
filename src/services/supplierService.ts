import { storageService } from './storageService';
import type { Supplier, PurchaseOrder } from '../types';

export const supplierService = {
  getSuppliers: (): Supplier[] => {
    return storageService.get<Supplier[]>(storageService.KEYS.SUPPLIERS) || [];
  },

  addSupplier: (supplier: Omit<Supplier, 'supplierId' | 'totalOrdersPlaced' | 'totalAmountOrdered' | 'onTimeDeliveryRate' | 'reliabilityScore' | 'qualityScore' | 'joinedDate'>): Supplier => {
    const suppliers = supplierService.getSuppliers();
    const newSup: Supplier = {
      ...supplier,
      supplierId: storageService.generateId('sup'),
      totalOrdersPlaced: 0,
      totalAmountOrdered: 0,
      onTimeDeliveryRate: 100,
      reliabilityScore: 90,
      qualityScore: 90,
      joinedDate: new Date().toISOString().split('T')[0]
    };
    suppliers.unshift(newSup);
    storageService.set(storageService.KEYS.SUPPLIERS, suppliers);
    storageService.logActivity('CREATE_SUPPLIER', `Added supplier "${supplier.name}"`, 'supplier', newSup.supplierId);
    return newSup;
  },

  updateSupplier: (supplierId: string, updates: Partial<Supplier>): void => {
    const suppliers = supplierService.getSuppliers();
    const updated = suppliers.map(s => s.supplierId === supplierId ? { ...s, ...updates } : s);
    storageService.set(storageService.KEYS.SUPPLIERS, updated);
  },

  deleteSupplier: (supplierId: string): void => {
    const suppliers = supplierService.getSuppliers();
    const filtered = suppliers.filter(s => s.supplierId !== supplierId);
    storageService.set(storageService.KEYS.SUPPLIERS, filtered);
    storageService.logActivity('DELETE_SUPPLIER', `Deleted supplier ID ${supplierId}`, 'supplier', supplierId);
  },

  // PURCHASE ORDERS
  getPurchaseOrders: (supplierId?: string): PurchaseOrder[] => {
    const pos = storageService.get<PurchaseOrder[]>(storageService.KEYS.PURCHASE_ORDERS) || [];
    if (supplierId) {
      return pos.filter(po => po.supplierId === supplierId).sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return pos.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createPurchaseOrder: (po: Omit<PurchaseOrder, 'poId' | 'status' | 'createdAt' | 'createdBy'>): PurchaseOrder => {
    const pos = supplierService.getPurchaseOrders();
    const newPO: PurchaseOrder = {
      ...po,
      poId: storageService.generateId('po'),
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      createdBy: 'admin@example.com'
    };
    pos.unshift(newPO);
    storageService.set(storageService.KEYS.PURCHASE_ORDERS, pos);
    
    // Update supplier order stats
    const suppliers = supplierService.getSuppliers();
    const updated = suppliers.map(s => {
      if (s.supplierId === po.supplierId) {
        return {
          ...s,
          totalOrdersPlaced: s.totalOrdersPlaced + 1,
          totalAmountOrdered: s.totalAmountOrdered + po.totalAmount
        };
      }
      return s;
    });
    storageService.set(storageService.KEYS.SUPPLIERS, updated);

    storageService.logActivity('CREATE_PURCHASE_ORDER', `Created PO ${newPO.poId} for supplier ${po.supplierName}`, 'supplier', po.supplierId);
    return newPO;
  },

  updatePOStatus: (poId: string, status: PurchaseOrder['status']): void => {
    const pos = supplierService.getPurchaseOrders();
    const updated = pos.map(po => {
      if (po.poId === poId) {
        const timestamp = new Date().toISOString();
        const base = { ...po, status, updatedAt: timestamp };

        if (status === 'RECEIVED') {
          // Increment stock back into product list upon receiving shipment items
          const products = storageService.get<any[]>('demo_products') || [];
          po.items.forEach(item => {
            const prodIdx = products.findIndex(p => p.productId === item.productId);
            if (prodIdx !== -1) {
              const prevStock = products[prodIdx].stock;
              products[prodIdx].stock = prevStock + item.quantity;
              
              // Log movement
              const movements = storageService.get<any[]>('demo_stock_movements') || [];
              movements.unshift({
                movementId: storageService.generateId('mov'),
                productId: item.productId,
                productName: item.productName,
                type: 'RESTOCK',
                quantity: item.quantity,
                previousStock: prevStock,
                newStock: prevStock + item.quantity,
                reason: `Received purchase order ${poId}`,
                createdBy: 'admin@example.com',
                timestamp
              });
              storageService.set('demo_stock_movements', movements);
            }
          });
          storageService.set('demo_products', products);

          return { 
            ...base, 
            receivedAt: timestamp,
            actualDeliveryDate: timestamp,
            items: po.items.map(item => ({ ...item, receivedQuantity: item.quantity }))
          };
        }
        return base;
      }
      return po;
    });

    storageService.set(storageService.KEYS.PURCHASE_ORDERS, updated);
    storageService.logActivity('UPDATE_PO_STATUS', `PO ID ${poId} status updated to ${status}`);
  }
};

export default supplierService;
