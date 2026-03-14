/**
 * @module ProductForm
 * @description Create/edit product: Name, SKU, Category, UoM, Unit Cost, Initial Stock,
 * Reorder Point, Reorder Qty, Description. Also used as detail view with stock-per-location table.
 */
import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiSave, FiTrash2 } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { useToast } from '../../context/ToastContext';
import { calculateStockByLocation } from '../../utils/helpers';

export default function ProductForm() {
  const { id, action } = useParams();
  const isNew = id === 'new';
  const isEdit = action === 'edit' || isNew;
  const navigate = useNavigate();
  const { addToast } = useToast();
  const {
    products, categories, locations, warehouses,
    receipts, deliveries, transfers, adjustments, moveHistory,
    addProduct, updateProduct, deleteProduct
  } = useInventory();

  const existing = !isNew ? products.find(p => p.id === id) : null;

  const [form, setForm] = useState({
    name: '', sku: '', categoryId: categories[0]?.id || '', uom: 'Units',
    unitCost: 0, initialStock: 0, initialLocation: locations[0]?.id || '',
    reorderPoint: 5, reorderQty: 10, description: '',
  });

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name || '', sku: existing.sku || '',
        categoryId: existing.categoryId || '', uom: existing.uom || 'Units',
        unitCost: existing.unitCost || 0, initialStock: existing.initialStock || 0,
        initialLocation: existing.initialLocation || '',
        reorderPoint: existing.reorderPoint || 5, reorderQty: existing.reorderQty || 10,
        description: existing.description || '',
      });
    }
  }, [existing]);

  /** Stock by location for the detail view */
  const stockByLocation = useMemo(() => {
    if (!existing) return {};
    return calculateStockByLocation(existing, receipts, deliveries, transfers, adjustments);
  }, [existing, receipts, deliveries, transfers, adjustments]);

  /** Product-specific move history */
  const productMoves = useMemo(() => {
    if (!existing) return [];
    return moveHistory
      .filter(m => m.productId === existing.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 20);
  }, [existing, moveHistory]);

  function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) { addToast('Product name is required.', 'error'); return; }
    if (!form.sku.trim()) { addToast('SKU is required.', 'error'); return; }

    // Check SKU uniqueness
    const skuDuplicate = products.find(p => p.sku === form.sku && p.id !== id);
    if (skuDuplicate) { addToast('SKU must be unique.', 'error'); return; }

    if (isNew) {
      const newId = addProduct(form);
      addToast(`Product "${form.name}" created.`, 'success');
      navigate(`/products/${newId}`, { replace: true });
    } else {
      updateProduct({ id, ...form });
      addToast('Product updated.', 'success');
      navigate(`/products/${id}`, { replace: true });
    }
  }

  function handleDelete() {
    if (window.confirm(`Delete "${existing?.name}"? This cannot be undone.`)) {
      deleteProduct(id);
      addToast('Product deleted.', 'warning');
      navigate('/products');
    }
  }

  function updateField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  return (
    <div className="animate-in">
      <div className="detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <button className="btn-icon btn-ghost" onClick={() => navigate('/products')} aria-label="Back to products"><FiArrowLeft /></button>
          <h1 className="detail-ref">{isNew ? 'New Product' : existing?.name || 'Product'}</h1>
        </div>
        <div className="detail-actions">
          {!isNew && !isEdit && (
            <button className="btn btn-primary" onClick={() => navigate(`/products/${id}/edit`)}>Edit</button>
          )}
          {!isNew && isEdit && (
            <button className="btn btn-danger" onClick={handleDelete}><FiTrash2 /> Delete</button>
          )}
        </div>
      </div>

      {/* Form / Detail */}
      <div style={{ display: 'grid', gridTemplateColumns: isEdit ? '1fr' : '1fr 1fr', gap: 'var(--space-xl)' }}>
        <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
          <form onSubmit={handleSave}>
            <div className="detail-grid">
              <div className="form-group">
                <label htmlFor="pf-name" className="form-label">Name</label>
                <input id="pf-name" type="text" className="form-input" value={form.name}
                  onChange={e => updateField('name', e.target.value)} disabled={!isEdit}
                  placeholder="Product name" aria-required="true" />
              </div>
              <div className="form-group">
                <label htmlFor="pf-sku" className="form-label">SKU / Code</label>
                <input id="pf-sku" type="text" className="form-input" value={form.sku}
                  onChange={e => updateField('sku', e.target.value.toUpperCase())} disabled={!isEdit}
                  placeholder="e.g. DESK001" aria-required="true" />
              </div>
              <div className="form-group">
                <label htmlFor="pf-cat" className="form-label">Category</label>
                <select id="pf-cat" className="form-select" value={form.categoryId}
                  onChange={e => updateField('categoryId', e.target.value)} disabled={!isEdit}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="pf-uom" className="form-label">Unit of Measure</label>
                <select id="pf-uom" className="form-select" value={form.uom}
                  onChange={e => updateField('uom', e.target.value)} disabled={!isEdit}>
                  <option>Units</option><option>Kg</option><option>Liters</option><option>Meters</option><option>Reams</option><option>Boxes</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="pf-cost" className="form-label">Per Unit Cost (₹)</label>
                <input id="pf-cost" type="number" className="form-input" value={form.unitCost}
                  onChange={e => updateField('unitCost', parseFloat(e.target.value) || 0)} disabled={!isEdit} min={0} />
              </div>
              {isNew && (
                <>
                  <div className="form-group">
                    <label htmlFor="pf-init" className="form-label">Initial Stock</label>
                    <input id="pf-init" type="number" className="form-input" value={form.initialStock}
                      onChange={e => updateField('initialStock', parseInt(e.target.value) || 0)} min={0} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="pf-initloc" className="form-label">Initial Location</label>
                    <select id="pf-initloc" className="form-select" value={form.initialLocation}
                      onChange={e => updateField('initialLocation', e.target.value)}>
                      {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                </>
              )}
              <div className="form-group">
                <label htmlFor="pf-reorder" className="form-label">Reorder Point</label>
                <input id="pf-reorder" type="number" className="form-input" value={form.reorderPoint}
                  onChange={e => updateField('reorderPoint', parseInt(e.target.value) || 0)} disabled={!isEdit} min={0} />
              </div>
              <div className="form-group">
                <label htmlFor="pf-reorderqty" className="form-label">Reorder Quantity</label>
                <input id="pf-reorderqty" type="number" className="form-input" value={form.reorderQty}
                  onChange={e => updateField('reorderQty', parseInt(e.target.value) || 0)} disabled={!isEdit} min={0} />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 'var(--space-lg)' }}>
              <label htmlFor="pf-desc" className="form-label">Description</label>
              <textarea id="pf-desc" className="form-textarea" value={form.description}
                onChange={e => updateField('description', e.target.value)} disabled={!isEdit}
                placeholder="Product description" rows={3} />
            </div>
            {isEdit && (
              <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 'var(--space-xl)', width: '100%', justifyContent: 'center' }}>
                <FiSave /> {isNew ? 'Create Product' : 'Save Changes'}
              </button>
            )}
          </form>
        </div>

        {/* Stock by Location (view mode only) */}
        {!isEdit && existing && (
          <div>
            <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
              <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-lg)' }}>Stock by Location</h3>
              <table className="data-table">
                <thead><tr><th>Location</th><th style={{ textAlign: 'right' }}>On Hand</th></tr></thead>
                <tbody>
                  {Object.entries(stockByLocation).length === 0 ? (
                    <tr><td colSpan={2} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No stock data</td></tr>
                  ) : Object.entries(stockByLocation).map(([locId, qty]) => {
                    const loc = locations.find(l => l.id === locId);
                    return (
                      <tr key={locId} style={{ cursor: 'default' }}>
                        <td>{loc?.name || locId}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{qty}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
              <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-lg)' }}>Recent Moves</h3>
              {productMoves.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>No moves for this product.</div>
              ) : (
                <table className="data-table">
                  <thead><tr><th>Type</th><th>Reference</th><th>Qty</th><th>From → To</th></tr></thead>
                  <tbody>
                    {productMoves.map(m => (
                      <tr key={m.id} style={{ cursor: 'default' }}>
                        <td><span className="badge" style={{ background: m.type === 'IN' ? 'var(--color-success-bg)' : 'var(--color-danger-bg)', color: m.type === 'IN' ? 'var(--color-success)' : 'var(--color-danger)' }}>{m.type}</span></td>
                        <td>{m.reference}</td>
                        <td style={{ fontWeight: 600 }}>{m.quantity}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{m.from} → {m.to}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
