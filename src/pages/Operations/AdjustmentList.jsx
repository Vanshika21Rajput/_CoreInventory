/**
 * @module AdjustmentList
 * @description Lists stock adjustments and allows creating new ones.
 * Adjustments fix mismatches between recorded and physical stock.
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { formatDateTime } from '../../utils/helpers';

export default function AdjustmentList() {
  const { adjustments, getLocationName } = useInventory();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return adjustments.filter(a =>
      !search ||
      a.reference?.toLowerCase().includes(search.toLowerCase()) ||
      a.productName?.toLowerCase().includes(search.toLowerCase())
    );
  }, [adjustments, search]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock Adjustments</h1>
          <p className="page-subtitle">Fix mismatches between recorded and physical stock</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => navigate('/adjustments/new')}>
            <FiPlus /> NEW
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search by reference or product..."
            value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Search adjustments" />
        </div>
      </div>

      <div className="glass-card" style={{ overflow: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Product</th>
              <th>Location</th>
              <th>Recorded</th>
              <th>Counted</th>
              <th>Delta</th>
              <th>Reason</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No adjustments found.</td></tr>
            ) : filtered.map(a => (
              <tr key={a.id} style={{ cursor: 'default' }}>
                <td style={{ fontWeight: 600 }}>{a.reference}</td>
                <td>{a.productName}</td>
                <td>{getLocationName(a.location)}</td>
                <td>{a.recordedQty}</td>
                <td>{a.countedQty}</td>
                <td style={{
                  fontWeight: 700,
                  color: a.delta > 0 ? 'var(--color-success)' : a.delta < 0 ? 'var(--color-danger)' : 'var(--text-primary)'
                }}>
                  {a.delta > 0 ? '+' : ''}{a.delta}
                </td>
                <td style={{ color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {a.reason || '—'}
                </td>
                <td style={{ color: 'var(--text-muted)' }}>{formatDateTime(a.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
