import { generateId } from './helpers';

export function getSeedData() {
  const warehouses = [
    { id: 'wh1', name: 'Main Warehouse', shortCode: 'WH', address: '123 Industrial Area, Sector 5' },
    { id: 'wh2', name: 'Secondary Warehouse', shortCode: 'WH2', address: '456 Storage Park, Zone B' },
  ];

  const locations = [
    { id: 'loc1', name: 'Stock Room 1', shortCode: 'Stock1', warehouseId: 'wh1' },
    { id: 'loc2', name: 'Stock Room 2', shortCode: 'Stock2', warehouseId: 'wh1' },
    { id: 'loc3', name: 'Production Floor', shortCode: 'ProdFloor', warehouseId: 'wh1' },
    { id: 'loc4', name: 'Rack A', shortCode: 'RackA', warehouseId: 'wh2' },
    { id: 'loc5', name: 'Rack B', shortCode: 'RackB', warehouseId: 'wh2' },
  ];

  const categories = [
    { id: 'cat1', name: 'Furniture' },
    { id: 'cat2', name: 'Raw Materials' },
    { id: 'cat3', name: 'Electronics' },
    { id: 'cat4', name: 'Office Supplies' },
  ];

  const products = [
    { id: 'p1', name: 'Desk', sku: 'DESK001', categoryId: 'cat1', uom: 'Units', initialStock: 50, initialLocation: 'loc1', reorderPoint: 10, reorderQty: 25, unitCost: 3000, description: 'Office desk, wooden finish' },
    { id: 'p2', name: 'Table', sku: 'TBL001', categoryId: 'cat1', uom: 'Units', initialStock: 50, initialLocation: 'loc1', reorderPoint: 8, reorderQty: 20, unitCost: 3000, description: 'Conference table' },
    { id: 'p3', name: 'Steel Rods', sku: 'STL001', categoryId: 'cat2', uom: 'Kg', initialStock: 200, initialLocation: 'loc1', reorderPoint: 50, reorderQty: 100, unitCost: 85, description: 'Steel rods for construction' },
    { id: 'p4', name: 'Office Chair', sku: 'CHR001', categoryId: 'cat1', uom: 'Units', initialStock: 30, initialLocation: 'loc2', reorderPoint: 5, reorderQty: 15, unitCost: 4500, description: 'Ergonomic office chair' },
    { id: 'p5', name: 'Laptop Stand', sku: 'LST001', categoryId: 'cat3', uom: 'Units', initialStock: 3, initialLocation: 'loc2', reorderPoint: 5, reorderQty: 10, unitCost: 1200, description: 'Adjustable laptop stand' },
    { id: 'p6', name: 'Printer Paper', sku: 'PPR001', categoryId: 'cat4', uom: 'Reams', initialStock: 100, initialLocation: 'loc4', reorderPoint: 20, reorderQty: 50, unitCost: 250, description: 'A4 printer paper, 500 sheets per ream' },
  ];

  const receipts = [
    {
      id: 'rec1', reference: 'WH/IN/0001', status: 'Done',
      contact: 'Azure Interior', sourceLocation: 'vendor', warehouseId: 'wh1',
      scheduledDate: '2025-12-01', responsible: 'Admin',
      lines: [
        { id: 'rl1', productId: 'p1', productName: 'Desk', quantity: 10, location: 'loc1' },
        { id: 'rl2', productId: 'p3', productName: 'Steel Rods', quantity: 50, location: 'loc1' },
      ],
      createdAt: '2025-12-01T10:00:00',
    },
    {
      id: 'rec2', reference: 'WH/IN/0002', status: 'Ready',
      contact: 'Metro Supplies', sourceLocation: 'vendor', warehouseId: 'wh1',
      scheduledDate: '2026-03-15', responsible: 'Admin',
      lines: [
        { id: 'rl3', productId: 'p4', productName: 'Office Chair', quantity: 15, location: 'loc2' },
      ],
      createdAt: '2026-03-10T09:30:00',
    },
    {
      id: 'rec3', reference: 'WH/IN/0003', status: 'Draft',
      contact: 'Steel Corp', sourceLocation: 'vendor', warehouseId: 'wh1',
      scheduledDate: '2026-03-20', responsible: 'Admin',
      lines: [
        { id: 'rl4', productId: 'p3', productName: 'Steel Rods', quantity: 100, location: 'loc1' },
      ],
      createdAt: '2026-03-12T14:00:00',
    },
  ];

  const deliveries = [
    {
      id: 'del1', reference: 'WH/OUT/0001', status: 'Done',
      contact: 'Azure Interior', warehouseId: 'wh1',
      deliveryAddress: '789 Client Road, Block C', scheduledDate: '2025-12-05', responsible: 'Admin',
      operationType: 'Delivery',
      lines: [
        { id: 'dl1', productId: 'p1', productName: 'Desk', quantity: 6, location: 'loc1' },
      ],
      createdAt: '2025-12-04T11:00:00',
    },
    {
      id: 'del2', reference: 'WH/OUT/0002', status: 'Ready',
      contact: 'Global Traders', warehouseId: 'wh1',
      deliveryAddress: '321 Market Street', scheduledDate: '2026-03-14', responsible: 'Admin',
      operationType: 'Delivery',
      lines: [
        { id: 'dl2', productId: 'p2', productName: 'Table', quantity: 5, location: 'loc1' },
        { id: 'dl3', productId: 'p4', productName: 'Office Chair', quantity: 10, location: 'loc2' },
      ],
      createdAt: '2026-03-13T08:00:00',
    },
  ];

  const transfers = [
    {
      id: 'tr1', reference: 'WH/INT/0001', status: 'Done',
      sourceLocation: 'loc1', destLocation: 'loc3', warehouseId: 'wh1',
      scheduledDate: '2025-12-10', responsible: 'Admin',
      lines: [
        { id: 'tl1', productId: 'p3', productName: 'Steel Rods', quantity: 30 },
      ],
      createdAt: '2025-12-10T09:00:00',
    },
  ];

  const adjustments = [
    {
      id: 'adj1', reference: 'WH/ADJ/0001', status: 'Done',
      productId: 'p3', productName: 'Steel Rods', location: 'loc1',
      recordedQty: 220, countedQty: 217, delta: -3,
      reason: 'Damaged items found during inspection',
      responsible: 'Admin', createdAt: '2025-12-15T11:00:00',
    },
  ];

  const moveHistory = [
    { id: 'mv1', type: 'IN', reference: 'WH/IN/0001', productId: 'p1', productName: 'Desk', quantity: 10, from: 'Vendor', to: 'Stock Room 1', date: '2025-12-01T10:00:00' },
    { id: 'mv2', type: 'IN', reference: 'WH/IN/0001', productId: 'p3', productName: 'Steel Rods', quantity: 50, from: 'Vendor', to: 'Stock Room 1', date: '2025-12-01T10:00:00' },
    { id: 'mv3', type: 'OUT', reference: 'WH/OUT/0001', productId: 'p1', productName: 'Desk', quantity: 6, from: 'Stock Room 1', to: 'Azure Interior', date: '2025-12-05T11:00:00' },
    { id: 'mv4', type: 'TRANSFER', reference: 'WH/INT/0001', productId: 'p3', productName: 'Steel Rods', quantity: 30, from: 'Stock Room 1', to: 'Production Floor', date: '2025-12-10T09:00:00' },
    { id: 'mv5', type: 'ADJUST', reference: 'WH/ADJ/0001', productId: 'p3', productName: 'Steel Rods', quantity: -3, from: 'Stock Room 1', to: '—', date: '2025-12-15T11:00:00' },
  ];

  return { warehouses, locations, categories, products, receipts, deliveries, transfers, adjustments, moveHistory };
}
