/**
 * @module ReceiptList
 * @description Lists all receipts with search, filter, and list/kanban view toggle.
 * Per Excalidraw: shows Reference, From, Contact, To, Schedule date, Status columns.
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch, FiList, FiColumns } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { formatDate, getStatusClass } from '../../utils/helpers';

export default function ReceiptList() {
  const { receipts, warehouses } = useInventory();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [warehouseFilter, setWarehouseFilter] = useState('All');
  const [view, setView] = useState('list'); // 'list' | 'kanban'

  /** Filtered receipts based on search and status */
  const filtered = useMemo(() => {
    return receipts.filter(r => {
      const matchSearch = !search ||
        r.reference?.toLowerCase().includes(search.toLowerCase()) ||
        r.contact?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      const matchWarehouse = warehouseFilter === 'All' || String(r.warehouse?.id) === warehouseFilter || String(r.warehouseId) === warehouseFilter;
      return matchSearch && matchStatus && matchWarehouse;
    });
  }, [receipts, search, statusFilter, warehouseFilter]);

  /** Group receipts by status for kanban view */
  const kanbanGroups = useMemo(() => {
    const groups = { Draft: [], Ready: [], Done: [], Cancelled: [] };
    filtered.forEach(r => {
      if (groups[r.status]) groups[r.status].push(r);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Receipts</h1>
          <p className="page-subtitle">Incoming stock from vendors</p>
        </div>
        <div className="page-actions">
          <div className="view-toggle">
            <button className={`view-toggle-btn ${view === 'list' ? 'active' : ''}`}
              onClick={() => setView('list')} aria-label="List view">
              <FiList /> List
            </button>
            <button className={`view-toggle-btn ${view === 'kanban' ? 'active' : ''}`}
              onClick={() => setView('kanban')} aria-label="Kanban view">
              <FiColumns /> Kanban
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/receipts/new')}>
            <FiPlus /> NEW
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search by reference or contact..."
            value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Search receipts" />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }}
          value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          aria-label="Filter by status">
          <option value="All">All Status</option>
          <option value="Draft">Draft</option>
          <option value="Ready">Ready</option>
          <option value="Done">Done</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }}
          value={warehouseFilter} onChange={e => setWarehouseFilter(e.target.value)}
          aria-label="Filter by warehouse">
          <option value="All">All Warehouses</option>
          {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>

      {/* List View */}
      {view === 'list' && (
        <div className="glass-card" style={{ overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Contact</th>
                <th>From</th>
                <th>To</th>
                <th>Schedule Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No receipts found.</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id} onClick={() => navigate(`/receipts/${r.id}`)}>
                  <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{r.reference}</td>
                  <td>{r.contact || '—'}</td>
                  <td>{r.sourceLocation === 'vendor' ? 'Vendor' : r.sourceLocation}</td>
                  <td>{r.warehouseId || '—'}</td>
                  <td>{formatDate(r.scheduledDate)}</td>
                  <td><span className={`badge ${getStatusClass(r.status)}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Kanban View */}
      {view === 'kanban' && (
        <div className="kanban-board">
          {Object.entries(kanbanGroups).map(([status, items]) => (
            <div key={status} className="kanban-column">
              <div className="kanban-column-header">
                <span className="kanban-column-title">{status}</span>
                <span className="kanban-column-count">{items.length}</span>
              </div>
              {items.map(r => (
                <div key={r.id} className="kanban-card" onClick={() => navigate(`/receipts/${r.id}`)}>
                  <div className="kc-ref">{r.reference}</div>
                  <div className="kc-contact">{r.contact || '—'}</div>
                  <div className="kc-date">{formatDate(r.scheduledDate)}</div>
                </div>
              ))}
              {items.length === 0 && (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>
                  No items
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
