/**
 * @module DeliveryList
 * @description Lists all delivery orders with search, filters, and list/kanban toggle.
 * Per Excalidraw: columns are Reference, From, Contact, To, Schedule date, Status.
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch, FiList, FiColumns } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { formatDate, getStatusClass } from '../../utils/helpers';

export default function DeliveryList() {
  const { deliveries, warehouses } = useInventory();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [warehouseFilter, setWarehouseFilter] = useState('All');
  const [view, setView] = useState('list');

  const filtered = useMemo(() => {
    return deliveries.filter(d => {
      const matchSearch = !search ||
        d.reference?.toLowerCase().includes(search.toLowerCase()) ||
        d.contact?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || d.status === statusFilter;
      const matchWarehouse = warehouseFilter === 'All' || String(d.warehouse?.id) === warehouseFilter || String(d.warehouseId) === warehouseFilter;
      return matchSearch && matchStatus && matchWarehouse;
    });
  }, [deliveries, search, statusFilter, warehouseFilter]);

  const kanbanGroups = useMemo(() => {
    const groups = { Draft: [], Waiting: [], Ready: [], Done: [], Cancelled: [] };
    filtered.forEach(d => { if (groups[d.status]) groups[d.status].push(d); });
    return groups;
  }, [filtered]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Delivery Orders</h1>
          <p className="page-subtitle">Outgoing stock to customers</p>
        </div>
        <div className="page-actions">
          <div className="view-toggle">
            <button className={`view-toggle-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')} aria-label="List view"><FiList /> List</button>
            <button className={`view-toggle-btn ${view === 'kanban' ? 'active' : ''}`} onClick={() => setView('kanban')} aria-label="Kanban view"><FiColumns /> Kanban</button>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/deliveries/new')}><FiPlus /> NEW</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search by reference or contact..." value={search} onChange={e => setSearch(e.target.value)} aria-label="Search deliveries" />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="All">All Status</option>
          <option value="Draft">Draft</option>
          <option value="Waiting">Waiting</option>
          <option value="Ready">Ready</option>
          <option value="Done">Done</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={warehouseFilter} onChange={e => setWarehouseFilter(e.target.value)} aria-label="Filter by warehouse">
          <option value="All">All Warehouses</option>
          {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>

      {view === 'list' && (
        <div className="glass-card" style={{ overflow: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Reference</th><th>Contact</th><th>From</th><th>To</th><th>Schedule Date</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No deliveries found.</td></tr>
              ) : filtered.map(d => (
                <tr key={d.id} onClick={() => navigate(`/deliveries/${d.id}`)}>
                  <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{d.reference}</td>
                  <td>{d.contact || '—'}</td>
                  <td>{d.warehouseId || '—'}</td>
                  <td>{d.deliveryAddress || d.contact || '—'}</td>
                  <td>{formatDate(d.scheduledDate)}</td>
                  <td><span className={`badge ${getStatusClass(d.status)}`}>{d.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'kanban' && (
        <div className="kanban-board">
          {Object.entries(kanbanGroups).map(([status, items]) => (
            <div key={status} className="kanban-column">
              <div className="kanban-column-header">
                <span className="kanban-column-title">{status}</span>
                <span className="kanban-column-count">{items.length}</span>
              </div>
              {items.map(d => (
                <div key={d.id} className="kanban-card" onClick={() => navigate(`/deliveries/${d.id}`)}>
                  <div className="kc-ref">{d.reference}</div>
                  <div className="kc-contact">{d.contact || '—'}</div>
                  <div className="kc-date">{formatDate(d.scheduledDate)}</div>
                </div>
              ))}
              {items.length === 0 && <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>No items</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
