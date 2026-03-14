/**
 * @module DeliveryForm
 * @description Create/view delivery order. Per Excalidraw: WH/OUT/xxxx reference,
 * Delivery Address, Schedule Date, Operation type, Responsible, Products table.
 * Status flow: Draft → Waiting → Ready → Done.
 * Alerts red if product not in stock.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiTrash2, FiPrinter, FiCheck, FiX, FiAlertTriangle } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { today, getStatusClass } from '../../utils/helpers';

export default function DeliveryForm() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const {
    deliveries, productsWithStock, warehouses, locations,
    addDelivery, updateDelivery, validateDelivery, cancelDelivery
  } = useInventory();

  const existing = !isNew ? deliveries.find(d => d.id === Number(id)) : null;

  const [form, setForm] = useState({
    contact: '', deliveryAddress: '', warehouseId: warehouses[0]?.id || '',
    scheduledDate: today(), responsible: user?.name || 'Admin',
    operationType: 'Delivery',
    lines: [{ id: Date.now().toString(), productId: '', productName: '', quantity: 1, location: '' }],
  });
  const [status, setStatus] = useState('Draft');

  useEffect(() => {
    if (existing) {
      setForm({
        contact: existing.contact || '', deliveryAddress: existing.deliveryAddress || '',
        warehouseId: existing.warehouse?.id || '', scheduledDate: existing.scheduledDate || '',
        responsible: existing.responsible || '', operationType: existing.operationType || 'Delivery',
        lines: existing.lines?.length > 0
          ? existing.lines.map(l => ({
              id: l.id?.toString() || Date.now().toString(),
              productId: l.product?.id || '',
              productName: l.product?.name || '',
              quantity: l.quantity || 1,
              location: '',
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
      if (field === 'productId') {
        const p = productsWithStock.find(pr => pr.id === Number(value));
        lines[idx].productName = p?.name || '';
      }
      return { ...prev, lines };
    });
  }

  function addLine() {
    setForm(prev => ({
      ...prev, lines: [...prev.lines, { id: Date.now().toString(), productId: '', productName: '', quantity: 1, location: '' }]
    }));
  }

  function removeLine(idx) {
    if (form.lines.length <= 1) return;
    setForm(prev => ({ ...prev, lines: prev.lines.filter((_, i) => i !== idx) }));
  }

  /** Check if a line's product is out of stock */
  function isOutOfStock(line) {
    if (!line.productId) return false;
    const p = productsWithStock.find(pr => pr.id === Number(line.productId));
    return p && p.totalStock < line.quantity;
  }

  async function handleSave() {
    if (!form.contact.trim()) { addToast('Contact is required.', 'error'); return; }
    if (form.lines.some(l => !l.productId)) { addToast('All lines must have a product.', 'error'); return; }
    if (form.lines.some(l => l.quantity <= 0)) { addToast('Quantities must be > 0.', 'error'); return; }

    try {
      if (isNew) {
        const deliveryId = await addDelivery({
          ...form,
          warehouseId: Number(form.warehouseId),
          lines: form.lines.map(l => ({ ...l, productId: Number(l.productId), quantity: Number(l.quantity) })),
        });
        addToast('Delivery created.', 'success');
        navigate(`/deliveries/${deliveryId}`, { replace: true });
      } else {
        await updateDelivery({
          id: Number(id),
          ...form,
          warehouseId: Number(form.warehouseId),
          lines: form.lines.map(l => ({ ...l, productId: Number(l.productId), quantity: Number(l.quantity) })),
        });
        addToast('Delivery updated.', 'success');
      }
    } catch (err) {
      addToast(err.message || 'Failed to save delivery.', 'error');
    }
  }

  async function handleValidate() {
    try {
      await validateDelivery(Number(id));
      const flow = { Draft: 'Waiting', Waiting: 'Ready', Ready: 'Done' };
      const next = flow[status];
      if (next) { setStatus(next); addToast(`Delivery moved to ${next}.`, 'success'); }
    } catch (err) {
      addToast(err.message || 'Validation failed.', 'error');
    }
  }

  async function handleCancel() {
    try {
      await cancelDelivery(Number(id));
      setStatus('Cancelled');
      addToast('Delivery cancelled.', 'warning');
    } catch (err) {
      addToast(err.message || 'Cancel failed.', 'error');
    }
  }

  /** Button label changes per status */
  const validateLabel = status === 'Draft' ? 'Todo' : 'Validate';

  return (
    <div className="animate-in">
      <div className="detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <button className="btn-icon btn-ghost" onClick={() => navigate('/deliveries')} aria-label="Back"><FiArrowLeft /></button>
          <div>
            <h1 className="detail-ref">{isNew ? 'New Delivery' : existing?.reference || 'Delivery'}</h1>
            {!isNew && <span className={`badge ${getStatusClass(status)}`}>{status}</span>}
          </div>
        </div>
        <div className="detail-actions">
          {!isNew && status !== 'Done' && status !== 'Cancelled' && (
            <>
              <button className="btn btn-success" onClick={handleValidate}><FiCheck /> {validateLabel}</button>
              <button className="btn btn-secondary" onClick={() => window.print()}><FiPrinter /> Print</button>
              <button className="btn btn-danger" onClick={handleCancel}><FiX /> Cancel</button>
            </>
          )}
          {status === 'Done' && <button className="btn btn-secondary" onClick={() => window.print()}><FiPrinter /> Print</button>}
          {isEditable && <button className="btn btn-primary" onClick={handleSave}>{isNew ? 'Create' : 'Save'}</button>}
        </div>
      </div>

      <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        <div className="detail-grid">
          <div className="form-group">
            <label htmlFor="dl-contact" className="form-label">Contact</label>
            <input id="dl-contact" type="text" className="form-input" value={form.contact}
              onChange={e => setForm(p => ({ ...p, contact: e.target.value }))} disabled={!isEditable}
              placeholder="Customer name" aria-required="true" />
          </div>
          <div className="form-group">
            <label htmlFor="dl-address" className="form-label">Delivery Address</label>
            <input id="dl-address" type="text" className="form-input" value={form.deliveryAddress}
              onChange={e => setForm(p => ({ ...p, deliveryAddress: e.target.value }))} disabled={!isEditable}
              placeholder="Delivery address" />
          </div>
          <div className="form-group">
            <label htmlFor="dl-schedule" className="form-label">Schedule Date</label>
            <input id="dl-schedule" type="date" className="form-input" value={form.scheduledDate}
              onChange={e => setForm(p => ({ ...p, scheduledDate: e.target.value }))} disabled={!isEditable} />
          </div>
          <div className="form-group">
            <label htmlFor="dl-optype" className="form-label">Operation Type</label>
            <input id="dl-optype" type="text" className="form-input" value={form.operationType}
              onChange={e => setForm(p => ({ ...p, operationType: e.target.value }))} disabled={!isEditable} />
          </div>
          <div className="form-group">
            <label htmlFor="dl-responsible" className="form-label">Responsible</label>
            <input id="dl-responsible" type="text" className="form-input" value={form.responsible}
              onChange={e => setForm(p => ({ ...p, responsible: e.target.value }))} disabled={!isEditable} />
          </div>
          <div className="form-group">
            <label htmlFor="dl-warehouse" className="form-label">Warehouse</label>
            <select id="dl-warehouse" className="form-select" value={form.warehouseId}
              onChange={e => setForm(p => ({ ...p, warehouseId: e.target.value }))} disabled={!isEditable}>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
        <div className="product-lines-header">
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600 }}>Products</h3>
          {isEditable && <button className="add-line-btn" onClick={addLine}><FiPlus /> New Product</button>}
        </div>
        <table className="data-table">
          <thead><tr><th>Product</th><th>Quantity</th><th>Stock</th>{isEditable && <th style={{ width: 50 }}></th>}</tr></thead>
          <tbody>
            {form.lines.map((line, idx) => {
              const oos = isOutOfStock(line);
              const product = productsWithStock.find(p => p.id === line.productId);
              return (
                <tr key={line.id} className={oos ? 'row-alert' : ''} style={{ cursor: 'default' }}>
                  <td>
                    {isEditable ? (
                      <select className="form-select" value={line.productId}
                        onChange={e => updateLine(idx, 'productId', e.target.value)}>
                        <option value="">Select product...</option>
                        {productsWithStock.map(p => <option key={p.id} value={p.id}>[{p.sku}] {p.name}</option>)}
                      </select>
                    ) : <span>[{product?.sku}] {line.productName}</span>}
                  </td>
                  <td>
                    {isEditable ? (
                      <input type="number" className="form-input" style={{ width: 100 }} value={line.quantity} min={1}
                        onChange={e => updateLine(idx, 'quantity', parseInt(e.target.value) || 0)} />
                    ) : <span style={{ fontWeight: 600 }}>{line.quantity}</span>}
                  </td>
                  <td>
                    {product ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <span style={{ color: oos ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: 600 }}>
                          {product.totalStock}
                        </span>
                        {oos && <FiAlertTriangle style={{ color: 'var(--color-danger)' }} title="Insufficient stock" />}
                      </div>
                    ) : '—'}
                  </td>
                  {isEditable && (
                    <td>
                      <button className="btn-icon btn-ghost" onClick={() => removeLine(idx)} disabled={form.lines.length <= 1} aria-label="Remove line"><FiTrash2 /></button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
