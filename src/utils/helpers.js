export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function today() {
  return new Date().toISOString().split('T')[0];
}

export function generateReference(prefix, items) {
  const count = items.length + 1;
  return `${prefix}/${String(count).padStart(4, '0')}`;
}

export function getStockStatus(onHand, reorderPoint) {
  if (onHand <= 0) return 'out-of-stock';
  if (onHand <= (reorderPoint || 5)) return 'low-stock';
  return 'in-stock';
}

export function getStatusClass(status) {
  const map = {
    'Draft': 'badge-draft',
    'Waiting': 'badge-waiting',
    'Ready': 'badge-ready',
    'Done': 'badge-done',
    'Cancelled': 'badge-cancelled',
  };
  return map[status] || 'badge-draft';
}

export function calculateStockByLocation(product, receipts, deliveries, transfers, adjustments) {
  const stockMap = {};

  // Receipts (incoming) - add stock
  receipts.filter(r => r.status === 'Done').forEach(r => {
    r.lines.forEach(line => {
      if (line.productId === product.id) {
        const loc = line.location || r.warehouseId || 'default';
        stockMap[loc] = (stockMap[loc] || 0) + (line.quantity || 0);
      }
    });
  });

  // Deliveries (outgoing) - subtract stock
  deliveries.filter(d => d.status === 'Done').forEach(d => {
    d.lines.forEach(line => {
      if (line.productId === product.id) {
        const loc = line.location || d.warehouseId || 'default';
        stockMap[loc] = (stockMap[loc] || 0) - (line.quantity || 0);
      }
    });
  });

  // Transfers - subtract from source, add to destination
  transfers.filter(t => t.status === 'Done').forEach(t => {
    t.lines.forEach(line => {
      if (line.productId === product.id) {
        stockMap[t.sourceLocation] = (stockMap[t.sourceLocation] || 0) - (line.quantity || 0);
        stockMap[t.destLocation] = (stockMap[t.destLocation] || 0) + (line.quantity || 0);
      }
    });
  });

  // Adjustments
  adjustments.filter(a => a.status === 'Done').forEach(a => {
    if (a.productId === product.id) {
      const loc = a.location || 'default';
      stockMap[loc] = (stockMap[loc] || 0) + (a.delta || 0);
    }
  });

  // Add initial stock
  if (product.initialStock) {
    const loc = product.initialLocation || 'default';
    stockMap[loc] = (stockMap[loc] || 0) + product.initialStock;
  }

  return stockMap;
}

export function getTotalStock(product, receipts, deliveries, transfers, adjustments) {
  const stockMap = calculateStockByLocation(product, receipts, deliveries, transfers, adjustments);
  return Object.values(stockMap).reduce((sum, v) => sum + v, 0);
}

export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
