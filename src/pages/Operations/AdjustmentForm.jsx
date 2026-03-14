/**
 * @module AdjustmentForm
 * @description Create a stock adjustment: select product + location, enter physical count,
 * system calculates delta, validates and logs.
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCheck } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getTotalStock } from '../../utils/helpers';

export default function AdjustmentForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const {
    productsWithStock, locations, receipts, deliveries, transfers, adjustments,
    addAdjustment
  } = useInventory();

  const [productId, setProductId] = useState('');
  const [location, setLocation] = useState('');
  const [countedQty, setCountedQty] = useState('');
  const [reason, setReason] = useState('');

  /** Get the product's current recorded stock */
  const selectedProduct = useMemo(() =>
    productsWithStock.find(p => p.id === productId), [productsWithStock, productId]);

  const recordedQty = selectedProduct?.totalStock || 0;
  const delta = countedQty !== '' ? parseInt(countedQty) - recordedQty : 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!productId) { addToast('Select a product.', 'error'); return; }
    if (countedQty === '' || isNaN(parseInt(countedQty))) { addToast('Enter a valid counted quantity.', 'error'); return; }
    if (parseInt(countedQty) < 0) { addToast('Counted quantity cannot be negative.', 'error'); return; }

    addAdjustment({
      productId,
      productName: selectedProduct?.name || '',
      location: location || 'default',
      recordedQty,
      countedQty: parseInt(countedQty),
      delta,
      reason,
      responsible: user?.name || 'Admin',
    });

    addToast(`Stock adjustment recorded (${delta > 0 ? '+' : ''}${delta}).`, 'success');
    navigate('/adjustments');
  }

  return (
    <div className="animate-in">
      <div className="detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <button className="btn-icon btn-ghost" onClick={() => navigate('/adjustments')} aria-label="Back">
            <FiArrowLeft />
          </button>
          <h1 className="detail-ref">New Stock Adjustment</h1>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 'var(--space-xl)', maxWidth: 600 }}>
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="adj-product" className="form-label">Product</label>
            <select id="adj-product" className="form-select" value={productId}
              onChange={e => setProductId(e.target.value)} aria-required="true">
              <option value="">Select a product...</option>
              {productsWithStock.map(p => (
                <option key={p.id} value={p.id}>[{p.sku}] {p.name} (Stock: {p.totalStock})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="adj-location" className="form-label">Location</label>
            <select id="adj-location" className="form-select" value={location}
              onChange={e => setLocation(e.target.value)}>
              <option value="">All / Default</option>
              {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>

          {selectedProduct && (
            <div style={{
              background: 'var(--bg-glass)', border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)', padding: 'var(--space-lg)',
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-lg)', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginBottom: 4 }}>Recorded</div>
                  <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 700 }}>{recordedQty}</div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginBottom: 4 }}>Counted</div>
                  <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    {countedQty !== '' ? countedQty : '—'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-muted)', marginBottom: 4 }}>Delta</div>
                  <div style={{
                    fontSize: 'var(--font-2xl)', fontWeight: 700,
                    color: delta > 0 ? 'var(--color-success)' : delta < 0 ? 'var(--color-danger)' : 'var(--text-primary)'
                  }}>
                    {countedQty !== '' ? (delta > 0 ? '+' : '') + delta : '—'}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="adj-counted" className="form-label">Physical Count</label>
            <input id="adj-counted" type="number" className="form-input" min={0}
              value={countedQty} onChange={e => setCountedQty(e.target.value)}
              placeholder="Enter the counted quantity" aria-required="true" />
          </div>

          <div className="form-group">
            <label htmlFor="adj-reason" className="form-label">Reason (optional)</label>
            <textarea id="adj-reason" className="form-textarea" value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="e.g. Damaged items found during inspection" rows={3} />
          </div>

          <button type="submit" className="btn btn-success btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
            <FiCheck /> Apply Adjustment
          </button>
        </form>
      </div>
    </div>
  );
}
