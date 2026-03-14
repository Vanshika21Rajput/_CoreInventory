/**
 * @module TransferForm
 * @description Create/view internal transfer. Source → Destination location with product lines.
 * Status flow: Draft → Ready → Done.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { today, getStatusClass } from '../../utils/helpers';

export default function TransferForm() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { transfers, products, locations, addTransfer, validateTransfer, cancelTransfer } = useInventory();

  const existing = !isNew ? transfers.find(t => t.id === Number(id)) : null;

  const [form, setForm] = useState({
    sourceLocation: locations[0]?.id || '', destLocation: locations[1]?.id || '',
    scheduledDate: today(), responsible: user?.name || 'Admin',
    lines: [{ id: Date.now().toString(), productId: '', productName: '', quantity: 1 }],
  });
  const [status, setStatus] = useState('Draft');

  useEffect(() => {
    if (existing) {
      setForm({
        sourceLocation: existing.sourceLocation?.id || existing.sourceLocation || '',
        destLocation: existing.destLocation?.id || existing.destLocation || '',
        scheduledDate: existing.scheduledDate || '', responsible: existing.responsible || '',
        lines: existing.lines?.length > 0
          ? existing.lines.map(l => ({
              id: l.id?.toString() || Date.now().toString(),
              productId: l.product?.id || '',
              productName: l.product?.name || '',
              quantity: l.quantity || 1,
            }))
          : [{ id: Date.now().toString(), productId: '', productName: '', quantity: 1 }],
      });
      setStatus(existing.status);
    }
  }, [existing]);

  const isEditable = isNew || status === 'Draft';

  function updateLine(idx, field, value) {
    setForm(prev => {
      const lines = [...prev.lines];
      lines[idx] = { ...lines[idx], [field]: value };
      if (field === 'productId') { lines[idx].productName = products.find(p => p.id === value)?.name || ''; }
      return { ...prev, lines };
    });
  }

  function addLine() { setForm(prev => ({ ...prev, lines: [...prev.lines, { id: Date.now().toString(), productId: '', productName: '', quantity: 1 }] })); }
  function removeLine(idx) { if (form.lines.length <= 1) return; setForm(prev => ({ ...prev, lines: prev.lines.filter((_, i) => i !== idx) })); }

  async function handleSave() {
    if (!form.sourceLocation || !form.destLocation) { addToast('Source and destination are required.', 'error'); return; }
    if (form.sourceLocation === form.destLocation) { addToast('Source and destination must differ.', 'error'); return; }
    if (form.lines.some(l => !l.productId || l.quantity <= 0)) { addToast('All lines must have a product and quantity > 0.', 'error'); return; }

    try {
      if (isNew) {
        const transferId = await addTransfer({
          ...form,
          sourceLocationId: Number(form.sourceLocation),
          destLocationId: Number(form.destLocation),
          lines: form.lines.map(l => ({ ...l, productId: Number(l.productId), quantity: Number(l.quantity) })),
        });
        addToast('Transfer created.', 'success');
        navigate(`/transfers/${transferId}`, { replace: true });
      } else {
        addToast('Editing existing transfers is not supported. Create a new one.', 'info');
      }
    } catch (err) {
      addToast(err.message || 'Failed to save transfer.', 'error');
    }
  }

  async function handleValidate() {
    try {
      await validateTransfer(Number(id));
      const next = status === 'Draft' ? 'Ready' : 'Done';
      setStatus(next);
      addToast(`Transfer moved to ${next}.`, 'success');
    } catch (err) {
      addToast(err.message || 'Validation failed.', 'error');
    }
  }

  return (
    <div className="animate-in">
      <div className="detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <button className="btn-icon btn-ghost" onClick={() => navigate('/transfers')} aria-label="Back"><FiArrowLeft /></button>
          <div>
            <h1 className="detail-ref">{isNew ? 'New Transfer' : existing?.reference || 'Transfer'}</h1>
            {!isNew && <span className={`badge ${getStatusClass(status)}`}>{status}</span>}
          </div>
        </div>
        <div className="detail-actions">
          {!isNew && status !== 'Done' && status !== 'Cancelled' && (
            <>
              <button className="btn btn-success" onClick={handleValidate}><FiCheck /> Validate</button>
              <button className="btn btn-danger" onClick={() => { cancelTransfer(id); setStatus('Cancelled'); }}><FiX /> Cancel</button>
            </>
          )}
          {isEditable && <button className="btn btn-primary" onClick={handleSave}>{isNew ? 'Create' : 'Save'}</button>}
        </div>
      </div>

      <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        <div className="detail-grid">
          <div className="form-group">
            <label htmlFor="tf-from" className="form-label">From Location</label>
            <select id="tf-from" className="form-select" value={form.sourceLocation}
              onChange={e => setForm(p => ({ ...p, sourceLocation: e.target.value }))} disabled={!isEditable}>
              {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="tf-to" className="form-label">To Location</label>
            <select id="tf-to" className="form-select" value={form.destLocation}
              onChange={e => setForm(p => ({ ...p, destLocation: e.target.value }))} disabled={!isEditable}>
              {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="tf-date" className="form-label">Schedule Date</label>
            <input id="tf-date" type="date" className="form-input" value={form.scheduledDate}
              onChange={e => setForm(p => ({ ...p, scheduledDate: e.target.value }))} disabled={!isEditable} />
          </div>
          <div className="form-group">
            <label htmlFor="tf-resp" className="form-label">Responsible</label>
            <input id="tf-resp" type="text" className="form-input" value={form.responsible}
              onChange={e => setForm(p => ({ ...p, responsible: e.target.value }))} disabled={!isEditable} />
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
        <div className="product-lines-header">
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600 }}>Products</h3>
          {isEditable && <button className="add-line-btn" onClick={addLine}><FiPlus /> Add Product</button>}
        </div>
        <table className="data-table">
          <thead><tr><th>Product</th><th>Quantity</th>{isEditable && <th style={{ width: 50 }}></th>}</tr></thead>
          <tbody>
            {form.lines.map((line, idx) => (
              <tr key={line.id} style={{ cursor: 'default' }}>
                <td>{isEditable ? (
                  <select className="form-select" value={line.productId} onChange={e => updateLine(idx, 'productId', e.target.value)}>
                    <option value="">Select...</option>
                    {products.map(p => <option key={p.id} value={p.id}>[{p.sku}] {p.name}</option>)}
                  </select>
                ) : <span>{line.productName}</span>}</td>
                <td>{isEditable ? (
                  <input type="number" className="form-input" style={{ width: 100 }} value={line.quantity} min={1}
                    onChange={e => updateLine(idx, 'quantity', parseInt(e.target.value) || 0)} />
                ) : <span style={{ fontWeight: 600 }}>{line.quantity}</span>}</td>
                {isEditable && (<td><button className="btn-icon btn-ghost" onClick={() => removeLine(idx)} disabled={form.lines.length <= 1}><FiTrash2 /></button></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
