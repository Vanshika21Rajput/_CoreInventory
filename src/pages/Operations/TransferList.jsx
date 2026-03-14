/**
 * @module TransferList
 * @description Lists all internal transfers.
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { formatDate, getStatusClass } from '../../utils/helpers';

export default function TransferList() {
  const { transfers, locations, getLocationName } = useInventory();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');

  const filtered = useMemo(() => {
    return transfers.filter(t => {
      const matchSearch = !search || t.reference?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchLoc = locationFilter === 'All' || String(t.sourceLocation?.id) === locationFilter || String(t.destLocation?.id) === locationFilter;
      return matchSearch && matchStatus && matchLoc;
    });
  }, [transfers, search, statusFilter, locationFilter]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Internal Transfers</h1>
          <p className="page-subtitle">Move stock between locations</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => navigate('/transfers/new')}><FiPlus /> NEW</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box"><FiSearch className="search-icon" /><input type="text" placeholder="Search reference..." value={search} onChange={e => setSearch(e.target.value)} aria-label="Search transfers" /></div>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="All">All</option><option value="Draft">Draft</option><option value="Ready">Ready</option><option value="Done">Done</option><option value="Cancelled">Cancelled</option>
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }} value={locationFilter} onChange={e => setLocationFilter(e.target.value)} aria-label="Filter by location">
          <option value="All">All Locations</option>
          {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </div>

      <div className="glass-card" style={{ overflow: 'auto' }}>
        <table className="data-table">
          <thead><tr><th>Reference</th><th>From</th><th>To</th><th>Products</th><th>Schedule Date</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No transfers found.</td></tr>
            ) : filtered.map(t => (
              <tr key={t.id} onClick={() => navigate(`/transfers/${t.id}`)}>
                <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{t.reference}</td>
                <td>{getLocationName(t.sourceLocation)}</td>
                <td>{getLocationName(t.destLocation)}</td>
                <td>{t.lines?.length || 0} item{(t.lines?.length || 0) !== 1 ? 's' : ''}</td>
                <td>{formatDate(t.scheduledDate)}</td>
                <td><span className={`badge ${getStatusClass(t.status)}`}>{t.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
