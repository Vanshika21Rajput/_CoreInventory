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




export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
