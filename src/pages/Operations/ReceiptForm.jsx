/**
 * @module ReceiptForm
 * @description Create/view/edit receipt. Per Excalidraw: shows reference (auto WH/IN/xxxx),
 * Receive From, Schedule Date, Responsible (auto-fill), Products table.
 * Status flow: Draft → Ready → Done. Buttons: Validate, Print, Cancel.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiTrash2, FiPrinter, FiCheck, FiX } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { today, getStatusClass } from '../../utils/helpers';

export default function ReceiptForm() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const {
    receipts, products, warehouses, locations,
    addReceipt, updateReceipt, validateReceipt, cancelReceipt
  } = useInventory();

  const existing = !isNew ? receipts.find(r => r.id === Number(id)) : null;

  const [form, setForm] = useState({
    contact: '',
    sourceLocation: 'vendor',
    warehouseId: warehouses[0]?.id || '',
    scheduledDate: today(),
    responsible: user?.name || 'Admin',
    lines: [{ id: Date.now().toString(), productId: '', productName: '', quantity: 1, location: '' }],
  });
  const [status, setStatus] = useState('Draft');

  // Load existing receipt data — map nested JPA objects to flat form fields
  useEffect(() => {
    if (existing) {
      setForm({
        contact: existing.contact || '',
        sourceLocation: existing.sourceLocation || 'vendor',
        warehouseId: existing.warehouse?.id || '',
        scheduledDate: existing.scheduledDate || '',
        responsible: existing.responsible || '',
        lines: existing.lines?.length > 0
          ? existing.lines.map(l => ({
              id: l.id?.toString() || Date.now().toString(),
              productId: l.product?.id || '',
              productName: l.product?.name || '',
              quantity: l.quantity || 1,
              location: l.location?.id || '',
            }))
          : [{ id: Date.now().toString(), productId: '', productName: '', quantity: 1, location: '' }],
      });
      setStatus(existing.status);
    }
  }, [existing]);

  const isEditable = isNew || status === 'Draft';

  function updateLine(idx, field, value) {
    setForm(prev => {
      const lines = [...prev.lines];
      lines[idx] = { ...lines[idx], [field]: value };
      // Auto-fill product name when product selected
      if (field === 'productId') {
        const p = products.find(pr => pr.id === Number(value));
        lines[idx].productName = p?.name || '';
      }
      return { ...prev, lines };
    });
  }

  function addLine() {
    setForm(prev => ({
      ...prev,
      lines: [...prev.lines, { id: Date.now().toString(), productId: '', productName: '', quantity: 1, location: '' }]
    }));
  }

  function removeLine(idx) {
    if (form.lines.length <= 1) return;
    setForm(prev => ({ ...prev, lines: prev.lines.filter((_, i) => i !== idx) }));
  }

  async function handleSave() {
    // Validate required fields
    if (!form.contact.trim()) { addToast('Contact/Supplier is required.', 'error'); return; }
    if (form.lines.some(l => !l.productId)) { addToast('All product lines must have a product selected.', 'error'); return; }
    if (form.lines.some(l => l.quantity <= 0)) { addToast('Quantity must be greater than 0.', 'error'); return; }

    try {
      if (isNew) {
        const receiptId = await addReceipt({
          ...form,
          warehouseId: Number(form.warehouseId),
          lines: form.lines.map(l => ({ ...l, productId: Number(l.productId), locationId: l.location ? Number(l.location) : null, quantity: Number(l.quantity) })),
        });
        addToast('Receipt created.', 'success');
        navigate(`/receipts/${receiptId}`, { replace: true });
      } else {
        await updateReceipt({
          id: Number(id),
          ...form,
          warehouseId: Number(form.warehouseId),
          lines: form.lines.map(l => ({ ...l, productId: Number(l.productId), locationId: l.location ? Number(l.location) : null, quantity: Number(l.quantity) })),
        });
        addToast('Receipt updated.', 'success');
      }
    } catch (err) {
      addToast(err.message || 'Failed to save receipt.', 'error');
    }
  }

  async function handleValidate() {
    try {
      await validateReceipt(Number(id));
      const nextStatus = status === 'Draft' ? 'Ready' : 'Done';
      setStatus(nextStatus);
      addToast(`Receipt moved to ${nextStatus}.`, 'success');
    } catch (err) {
      addToast(err.message || 'Validation failed.', 'error');
    }
  }

  async function handleCancel() {
    try {
      await cancelReceipt(Number(id));
      setStatus('Cancelled');
      addToast('Receipt cancelled.', 'warning');
    } catch (err) {
      addToast(err.message || 'Cancel failed.', 'error');
    }
  }

  /** Print the receipt (opens browser print dialog) */
  function handlePrint() {
    window.print();
  }

  return (
    <div className="animate-in">
      {/* Header */}
      <div className="detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <button className="btn-icon btn-ghost" onClick={() => navigate('/receipts')} aria-label="Back to receipts">
            <FiArrowLeft />
          </button>
          <div>
            <h1 className="detail-ref">{isNew ? 'New Receipt' : existing?.reference || 'Receipt'}</h1>
            {!isNew && <span className={`badge ${getStatusClass(status)}`}>{status}</span>}
          </div>
        </div>
        <div className="detail-actions">
          {!isNew && status !== 'Done' && status !== 'Cancelled' && (
            <>
              <button className="btn btn-success" onClick={handleValidate}>
                <FiCheck /> {status === 'Draft' ? 'Validate' : 'Validate'}
              </button>
              <button className="btn btn-secondary" onClick={handlePrint}>
                <FiPrinter /> Print
              </button>
              <button className="btn btn-danger" onClick={handleCancel}>
                <FiX /> Cancel
              </button>
            </>
          )}
          {status === 'Done' && (
            <button className="btn btn-secondary" onClick={handlePrint}>
              <FiPrinter /> Print
            </button>
          )}
          {isEditable && (
            <button className="btn btn-primary" onClick={handleSave}>
              {isNew ? 'Create' : 'Save'}
            </button>
          )}
        </div>
      </div>

      {/* Form Fields */}
      <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        <div className="detail-grid">
          <div className="form-group">
            <label htmlFor="rc-contact" className="form-label">Receive From (Supplier)</label>
            <input id="rc-contact" type="text" className="form-input"
              value={form.contact} onChange={e => setForm(p => ({ ...p, contact: e.target.value }))}
              disabled={!isEditable} placeholder="Supplier / Contact name" aria-required="true" />
          </div>
          <div className="form-group">
            <label htmlFor="rc-schedule" className="form-label">Schedule Date</label>
            <input id="rc-schedule" type="date" className="form-input"
              value={form.scheduledDate} onChange={e => setForm(p => ({ ...p, scheduledDate: e.target.value }))}
              disabled={!isEditable} />
          </div>
          <div className="form-group">
            <label htmlFor="rc-warehouse" className="form-label">Warehouse</label>
            <select id="rc-warehouse" className="form-select"
              value={form.warehouseId} onChange={e => setForm(p => ({ ...p, warehouseId: e.target.value }))}
              disabled={!isEditable}>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="rc-responsible" className="form-label">Responsible</label>
            <input id="rc-responsible" type="text" className="form-input"
              value={form.responsible} onChange={e => setForm(p => ({ ...p, responsible: e.target.value }))}
              disabled={!isEditable} />
          </div>
        </div>
      </div>

      {/* Product Lines */}
      <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
        <div className="product-lines-header">
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600 }}>Products</h3>
          {isEditable && (
            <button className="add-line-btn" onClick={addLine}>
              <FiPlus /> New Product
            </button>
          )}
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Location</th>
              <th>Quantity</th>
              {isEditable && <th style={{ width: 50 }}></th>}
            </tr>
          </thead>
          <tbody>
            {form.lines.map((line, idx) => (
              <tr key={line.id} style={{ cursor: 'default' }}>
                <td>
                  {isEditable ? (
                    <select className="form-select" value={line.productId}
                      onChange={e => updateLine(idx, 'productId', e.target.value)}
                      aria-label={`Product for line ${idx + 1}`}>
                      <option value="">Select product...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>[{p.sku}] {p.name}</option>
                      ))}
                    </select>
                  ) : (
                    <span>[{products.find(p => p.id === line.productId)?.sku}] {line.productName}</span>
                  )}
                </td>
                <td>
                  {isEditable ? (
                    <select className="form-select" value={line.location}
                      onChange={e => updateLine(idx, 'location', e.target.value)}
                      aria-label={`Location for line ${idx + 1}`}>
                      <option value="">Default</option>
                      {locations.filter(l => String(l.warehouse?.id) === String(form.warehouseId)).map(l => (
                        <option key={l.id} value={l.id}>{l.name}</option>
                      ))}
                    </select>
                  ) : (
                    <span>{locations.find(l => l.id === line.location)?.name || 'Default'}</span>
                  )}
                </td>
                <td>
                  {isEditable ? (
                    <input type="number" className="form-input" style={{ width: 100 }}
                      value={line.quantity} min={1}
                      onChange={e => updateLine(idx, 'quantity', parseInt(e.target.value) || 0)}
                      aria-label={`Quantity for line ${idx + 1}`} />
                  ) : (
                    <span style={{ fontWeight: 600 }}>{line.quantity}</span>
                  )}
                </td>
                {isEditable && (
                  <td>
                    <button className="btn-icon btn-ghost" onClick={() => removeLine(idx)}
                      disabled={form.lines.length <= 1} aria-label="Remove line">
                      <FiTrash2 />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
