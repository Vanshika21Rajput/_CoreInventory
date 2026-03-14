/**
 * @module MoveHistory
 * @description Full stock ledger — every stock-changing action is logged.
 * Per Excalidraw: columns Reference, Date, Contact, From, To, Quantity, Status.
 * IN moves in green, OUT moves in red.
 */
import { useState, useMemo } from 'react';
import { FiSearch, FiFilter } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { formatDateTime } from '../../utils/helpers';

export default function MoveHistory() {
  const { moveHistory } = useInventory();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = useMemo(() => {
    return moveHistory
      .filter(m => {
        const matchSearch = !search ||
          m.reference?.toLowerCase().includes(search.toLowerCase()) ||
          m.productName?.toLowerCase().includes(search.toLowerCase()) ||
          m.from?.toLowerCase().includes(search.toLowerCase()) ||
          m.to?.toLowerCase().includes(search.toLowerCase());
        const matchType = typeFilter === 'All' || m.type === typeFilter;
        return matchSearch && matchType;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [moveHistory, search, typeFilter]);

  /** Color helper for move type */
  function getTypeStyle(type) {
    switch (type) {
      case 'IN': return { background: 'var(--color-success-bg)', color: 'var(--color-success)' };
      case 'OUT': return { background: 'var(--color-danger-bg)', color: 'var(--color-danger)' };
      case 'TRANSFER': return { background: 'var(--color-info-bg)', color: 'var(--color-info)' };
      case 'ADJUST': return { background: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
      default: return { background: 'var(--status-draft-bg)', color: 'var(--status-draft)' };
    }
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Move History</h1>
          <p className="page-subtitle">Complete stock movement ledger</p>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search by reference, product, or location..."
            value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Search move history" />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }}
          value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          aria-label="Filter by move type">
          <option value="All">All Types</option>
          <option value="IN">Receipt (IN)</option>
          <option value="OUT">Delivery (OUT)</option>
          <option value="TRANSFER">Transfer</option>
          <option value="ADJUST">Adjustment</option>
        </select>
      </div>

      <div className="glass-card" style={{ overflow: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Reference</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>From</th>
              <th>To</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No moves recorded yet.
                </td>
              </tr>
            ) : filtered.map(m => (
              <tr key={m.id} style={{ cursor: 'default' }}>
                <td>
                  <span className="badge" style={getTypeStyle(m.type)}>{m.type}</span>
                </td>
                <td style={{ fontWeight: 600 }}>{m.reference}</td>
                <td>{m.productName}</td>
                <td style={{
                  fontWeight: 700,
                  color: m.type === 'IN' ? 'var(--color-success)' :
                    m.type === 'OUT' || m.quantity < 0 ? 'var(--color-danger)' :
                    'var(--text-primary)',
                }}>
                  {m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : (m.quantity >= 0 ? '+' : '')}{Math.abs(m.quantity)}
                </td>
                <td>{m.from}</td>
                <td>{m.to}</td>
                <td style={{ color: 'var(--text-muted)' }}>{formatDateTime(m.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
