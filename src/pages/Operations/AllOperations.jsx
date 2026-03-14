import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { formatDate, getStatusClass } from '../../utils/helpers';

export default function AllOperations() {
  const { receipts, deliveries, transfers, adjustments, getLocationName } = useInventory();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const allOps = useMemo(() => {
    const arr = [];
    receipts.forEach(r => arr.push({ ...r, _type: 'Receipt', _date: r.scheduledDate, _contact: r.contact || 'Vendor' }));
    deliveries.forEach(d => arr.push({ ...d, _type: 'Delivery', _date: d.scheduledDate, _contact: d.contact || 'Customer' }));
    transfers.forEach(t => arr.push({ ...t, _type: 'Transfer', _date: t.scheduledDate, _contact: `${getLocationName(t.sourceLocation)} → ${getLocationName(t.destLocation)}` }));
    adjustments.forEach(a => arr.push({ ...a, _type: 'Adjustment', _date: a.date, _contact: a.productName || 'System', status: 'Done' }));
    
    // Sort descending by date
    arr.sort((a, b) => new Date(b._date || b.createdAt || 0) - new Date(a._date || a.createdAt || 0));
    return arr;
  }, [receipts, deliveries, transfers, adjustments, getLocationName]);

  const filtered = useMemo(() => {
    return allOps.filter(op => {
      const matchSearch = !search || op.reference?.toLowerCase().includes(search.toLowerCase()) || op._contact?.toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'All' || op._type === typeFilter;
      const matchStatus = statusFilter === 'All' || op.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [allOps, search, typeFilter, statusFilter]);

  const handleRowClick = (op) => {
    if (op._type === 'Receipt') navigate(`/receipts/${op.id}`);
    else if (op._type === 'Delivery') navigate(`/deliveries/${op.id}`);
    else if (op._type === 'Transfer') navigate(`/transfers/${op.id}`);
    else if (op._type === 'Adjustment') navigate(`/adjustments`);
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Operations</h1>
          <p className="page-subtitle">Unified view of all inventory movements</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search reference or contact..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="All">All Types</option>
          <option value="Receipt">Receipts</option>
          <option value="Delivery">Deliveries</option>
          <option value="Transfer">Transfers</option>
          <option value="Adjustment">Adjustments</option>
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Draft">Draft</option>
          <option value="Waiting">Waiting</option>
          <option value="Ready">Ready</option>
          <option value="Done">Done</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="glass-card" style={{ overflow: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Reference</th>
              <th>Contact / Details</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No operations found.</td></tr>
            ) : filtered.map(op => (
              <tr key={`${op._type}-${op.id}`} onClick={() => handleRowClick(op)}>
                <td style={{ fontWeight: 600 }}>{op._type}</td>
                <td style={{ color: 'var(--accent-primary)' }}>{op.reference}</td>
                <td>{op._contact}</td>
                <td>{formatDate(op._date)}</td>
                <td><span className={`badge ${getStatusClass(op.status)}`}>{op.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
