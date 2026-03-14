/**
 * @module Warehouses
 * @description Settings page for managing warehouses and their locations (racks, rooms, etc.).
 * Per Excalidraw: Warehouse has Name, Short Code, Address. Locations have Name, Short Code, Warehouse.
 */
import { useState, useMemo } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCheck, FiMapPin } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { useToast } from '../../context/ToastContext';

export default function Warehouses() {
  const {
    warehouses, locations,
    addWarehouse, updateWarehouse, deleteWarehouse,
    addLocation, updateLocation, deleteLocation
  } = useInventory();
  const { addToast } = useToast();

  const [showWhModal, setShowWhModal] = useState(false);
  const [showLocModal, setShowLocModal] = useState(false);
  const [editingWh, setEditingWh] = useState(null);
  const [editingLoc, setEditingLoc] = useState(null);
  const [activeWh, setActiveWh] = useState(warehouses[0]?.id || '');

  // Warehouse form
  const [whForm, setWhForm] = useState({ name: '', shortCode: '', address: '' });
  // Location form
  const [locForm, setLocForm] = useState({ name: '', shortCode: '', warehouseId: '' });

  const activeLocations = useMemo(() =>
    locations.filter(l => l.warehouseId === activeWh), [locations, activeWh]);

  // ===== Warehouse CRUD =====

  function openWhModal(wh = null) {
    setEditingWh(wh);
    setWhForm(wh ? { name: wh.name, shortCode: wh.shortCode, address: wh.address || '' } : { name: '', shortCode: '', address: '' });
    setShowWhModal(true);
  }

  function saveWarehouse() {
    if (!whForm.name.trim()) { addToast('Warehouse name is required.', 'error'); return; }
    if (!whForm.shortCode.trim()) { addToast('Short code is required.', 'error'); return; }

    if (editingWh) {
      updateWarehouse({ id: editingWh.id, ...whForm });
      addToast('Warehouse updated.', 'success');
    } else {
      const id = addWarehouse(whForm);
      setActiveWh(id);
      addToast('Warehouse created.', 'success');
    }
    setShowWhModal(false);
  }

  function removeWarehouse(id) {
    const hasLocations = locations.some(l => l.warehouseId === id);
    if (hasLocations) { addToast('Remove all locations first.', 'error'); return; }
    if (!window.confirm('Delete this warehouse?')) return;
    deleteWarehouse(id);
    if (activeWh === id) setActiveWh(warehouses[0]?.id || '');
    addToast('Warehouse deleted.', 'warning');
  }

  // ===== Location CRUD =====

  function openLocModal(loc = null) {
    setEditingLoc(loc);
    setLocForm(loc ? { name: loc.name, shortCode: loc.shortCode, warehouseId: loc.warehouseId } : { name: '', shortCode: '', warehouseId: activeWh });
    setShowLocModal(true);
  }

  function saveLocation() {
    if (!locForm.name.trim()) { addToast('Location name is required.', 'error'); return; }
    if (!locForm.shortCode.trim()) { addToast('Short code is required.', 'error'); return; }

    if (editingLoc) {
      updateLocation({ id: editingLoc.id, ...locForm });
      addToast('Location updated.', 'success');
    } else {
      addLocation(locForm);
      addToast('Location created.', 'success');
    }
    setShowLocModal(false);
  }

  function removeLocation(id) {
    if (!window.confirm('Delete this location?')) return;
    deleteLocation(id);
    addToast('Location deleted.', 'warning');
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Warehouses</h1>
          <p className="page-subtitle">Manage warehouses and their locations</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => openWhModal()}>
            <FiPlus /> New Warehouse
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 'var(--space-xl)' }}>
        {/* Warehouse list */}
        <div className="glass-card" style={{ padding: 'var(--space-md)' }}>
          <div style={{ padding: 'var(--space-sm) var(--space-md)', fontWeight: 600, fontSize: 'var(--font-sm)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Warehouses
          </div>
          {warehouses.map(wh => (
            <div key={wh.id}
              className={`nav-item ${activeWh === wh.id ? 'active' : ''}`}
              onClick={() => setActiveWh(wh.id)}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setActiveWh(wh.id)}>
              <span className="nav-icon"><FiMapPin /></span>
              <span style={{ flex: 1 }}>{wh.name}</span>
              <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{wh.shortCode}</span>
            </div>
          ))}
          {warehouses.length === 0 && (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>
              No warehouses yet.
            </div>
          )}
        </div>

        {/* Locations for active warehouse */}
        <div>
          {activeWh && (
            <>
              {/* Warehouse details */}
              {(() => {
                const wh = warehouses.find(w => w.id === activeWh);
                if (!wh) return null;
                return (
                  <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h2 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, marginBottom: 'var(--space-xs)' }}>{wh.name}</h2>
                        <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>Code: {wh.shortCode}</div>
                        {wh.address && <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginTop: 4 }}>{wh.address}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => openWhModal(wh)}><FiEdit2 /> Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => removeWarehouse(wh.id)}><FiTrash2 /></button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Locations */}
              <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                  <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600 }}>Locations</h3>
                  <button className="btn btn-sm btn-primary" onClick={() => openLocModal()}>
                    <FiPlus /> New Location
                  </button>
                </div>
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Short Code</th><th style={{ width: 100 }}>Actions</th></tr></thead>
                  <tbody>
                    {activeLocations.length === 0 ? (
                      <tr><td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No locations. Add one to get started.</td></tr>
                    ) : activeLocations.map(loc => (
                      <tr key={loc.id} style={{ cursor: 'default' }}>
                        <td style={{ fontWeight: 500 }}>{loc.name}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{loc.shortCode}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button className="btn-icon btn-ghost" onClick={() => openLocModal(loc)} aria-label={`Edit ${loc.name}`}><FiEdit2 /></button>
                            <button className="btn-icon btn-ghost" onClick={() => removeLocation(loc.id)} aria-label={`Delete ${loc.name}`}><FiTrash2 /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Warehouse Modal */}
      {showWhModal && (
        <div className="modal-overlay" onClick={() => setShowWhModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={editingWh ? 'Edit Warehouse' : 'New Warehouse'}>
            <div className="modal-header">
              <h2 className="modal-title">{editingWh ? 'Edit Warehouse' : 'New Warehouse'}</h2>
              <button className="btn-icon btn-ghost" onClick={() => setShowWhModal(false)} aria-label="Close"><FiX /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
              <div className="form-group">
                <label htmlFor="wh-name" className="form-label">Name</label>
                <input id="wh-name" type="text" className="form-input" value={whForm.name} onChange={e => setWhForm(p => ({ ...p, name: e.target.value }))} placeholder="Warehouse name" autoFocus aria-required="true" />
              </div>
              <div className="form-group">
                <label htmlFor="wh-code" className="form-label">Short Code</label>
                <input id="wh-code" type="text" className="form-input" value={whForm.shortCode} onChange={e => setWhForm(p => ({ ...p, shortCode: e.target.value.toUpperCase() }))} placeholder="e.g. WH" aria-required="true" />
              </div>
              <div className="form-group">
                <label htmlFor="wh-addr" className="form-label">Address</label>
                <textarea id="wh-addr" className="form-textarea" value={whForm.address} onChange={e => setWhForm(p => ({ ...p, address: e.target.value }))} placeholder="Address (optional)" rows={2} />
              </div>
              <button className="btn btn-primary" onClick={saveWarehouse} style={{ width: '100%', justifyContent: 'center' }}>
                <FiCheck /> {editingWh ? 'Save' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Location Modal */}
      {showLocModal && (
        <div className="modal-overlay" onClick={() => setShowLocModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={editingLoc ? 'Edit Location' : 'New Location'}>
            <div className="modal-header">
              <h2 className="modal-title">{editingLoc ? 'Edit Location' : 'New Location'}</h2>
              <button className="btn-icon btn-ghost" onClick={() => setShowLocModal(false)} aria-label="Close"><FiX /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
              <div className="form-group">
                <label htmlFor="loc-name" className="form-label">Name</label>
                <input id="loc-name" type="text" className="form-input" value={locForm.name} onChange={e => setLocForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Stock Room 1" autoFocus aria-required="true" />
              </div>
              <div className="form-group">
                <label htmlFor="loc-code" className="form-label">Short Code</label>
                <input id="loc-code" type="text" className="form-input" value={locForm.shortCode} onChange={e => setLocForm(p => ({ ...p, shortCode: e.target.value }))} placeholder="e.g. Stock1" aria-required="true" />
              </div>
              <div className="form-group">
                <label htmlFor="loc-wh" className="form-label">Warehouse</label>
                <select id="loc-wh" className="form-select" value={locForm.warehouseId} onChange={e => setLocForm(p => ({ ...p, warehouseId: e.target.value }))}>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={saveLocation} style={{ width: '100%', justifyContent: 'center' }}>
                <FiCheck /> {editingLoc ? 'Save' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
