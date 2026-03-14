/**
 * @module Dashboard
 * @description Landing page showing KPIs (receipt/delivery operations stats per Excalidraw),
 * charts, and recent activity. Shows Late/Waiting/Operations counts per the diagram.
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiPackage, FiAlertTriangle, FiArrowDownCircle,
  FiArrowUpCircle, FiRepeat, FiTrendingUp
} from 'react-icons/fi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { useInventory } from '../context/InventoryContext';
import { formatDateTime } from '../utils/helpers';
import useDocumentTitle from '../hooks/useDocumentTitle';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const {
    productsWithStock, receipts, deliveries, transfers,
    moveHistory, categories, stockAlerts
  } = useInventory();
  const navigate = useNavigate();

  /** Compute KPI values */
  const kpis = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Receipt stats (per Excalidraw: Late, Operations, to receive)
    const activeReceipts = receipts.filter(r => r.status !== 'Done' && r.status !== 'Cancelled');
    const receiptLate = activeReceipts.filter(r => new Date(r.scheduledDate) < today).length;
    const receiptWaiting = activeReceipts.filter(r => r.status === 'Waiting').length;
    const receiptOps = activeReceipts.length;
    const toReceive = activeReceipts.filter(r => r.status === 'Ready').length;

    // Delivery stats (per Excalidraw: Late, Waiting, Operations, to Deliver)
    const activeDeliveries = deliveries.filter(d => d.status !== 'Done' && d.status !== 'Cancelled');
    const deliveryLate = activeDeliveries.filter(d => new Date(d.scheduledDate) < today).length;
    const deliveryWaiting = activeDeliveries.filter(d => d.status === 'Waiting').length;
    const deliveryOps = activeDeliveries.length;
    const toDeliver = activeDeliveries.filter(d => d.status === 'Ready').length;

    // Transfer stats
    const activeTransfers = transfers.filter(t => t.status !== 'Done' && t.status !== 'Cancelled');

    return {
      totalProducts: productsWithStock.length,
      lowStock: stockAlerts.length,
      receiptLate, receiptWaiting, receiptOps, toReceive,
      deliveryLate, deliveryWaiting, deliveryOps, toDeliver,
      pendingTransfers: activeTransfers.length,
    };
  }, [productsWithStock, receipts, deliveries, transfers, stockAlerts]);

  /** Category distribution doughnut chart */
  const categoryChartData = useMemo(() => {
    const catCounts = {};
    productsWithStock.forEach(p => {
      const catId = p.category?.id;
      const cat = catId ? categories.find(c => c.id === catId) : null;
      const name = cat?.name || 'Uncategorized';
      catCounts[name] = (catCounts[name] || 0) + (p.totalStock || 0);
    });
    return {
      labels: Object.keys(catCounts),
      datasets: [{
        data: Object.values(catCounts),
        backgroundColor: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'],
        borderWidth: 0,
      }],
    };
  }, [productsWithStock, categories]);

  /** Stock levels bar chart */
  const stockChartData = useMemo(() => {
    const top = productsWithStock.slice(0, 8);
    return {
      labels: top.map(p => p.name),
      datasets: [{
        label: 'On Hand',
        data: top.map(p => p.totalStock),
        backgroundColor: top.map(p =>
          p.stockStatus === 'out-of-stock' ? '#ef4444' :
          p.stockStatus === 'low-stock' ? '#f59e0b' : '#6366f1'
        ),
        borderRadius: 6,
      }],
    };
  }, [productsWithStock]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } } },
    scales: {
      x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' } },
      y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { family: 'Inter' } } } },
  };

  /** Recent moves (last 10) */
  const recentMoves = useMemo(() => {
    return [...moveHistory].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
  }, [moveHistory]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your inventory operations</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card">
          <div className="kpi-icon" style={{ background: 'var(--accent-primary-bg)', color: 'var(--accent-primary)' }}>
            <FiPackage />
          </div>
          <div className="kpi-value">{kpis.totalProducts}</div>
          <div className="kpi-label">Total Products</div>
        </div>

        <div className="glass-card kpi-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/products')}>
          <div className="kpi-icon" style={{ background: 'var(--color-warning-bg)', color: 'var(--color-warning)' }}>
            <FiAlertTriangle />
          </div>
          <div className="kpi-value" style={{ color: kpis.lowStock > 0 ? 'var(--color-warning)' : undefined }}>
            {kpis.lowStock}
          </div>
          <div className="kpi-label">Low / Out of Stock</div>
        </div>

        <div className="glass-card kpi-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/transfers')}>
          <div className="kpi-icon" style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}>
            <FiRepeat />
          </div>
          <div className="kpi-value">{kpis.pendingTransfers}</div>
          <div className="kpi-label">Pending Transfers</div>
        </div>
      </div>

      {/* Operation Cards — per Excalidraw */}
      <div className="dashboard-operations">
        <div className="glass-card operation-card" onClick={() => navigate('/receipts')} role="link" tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && navigate('/receipts')}>
          <div className="op-header">
            <h2 className="op-title">Receipt</h2>
            <FiArrowDownCircle style={{ color: 'var(--color-success)', fontSize: '1.5rem' }} />
          </div>
          <div className="op-stats">
            <div className="op-stat">
              <span className="stat-label">Late</span>
              <span className={`stat-value ${kpis.receiptLate > 0 ? 'late' : ''}`}>{kpis.receiptLate}</span>
            </div>
            <div className="op-stat">
              <span className="stat-label">Operations</span>
              <span className="stat-value ops">{kpis.receiptOps}</span>
            </div>
            <div className="op-stat">
              <span className="stat-label">To Receive</span>
              <span className="stat-value">{kpis.toReceive}</span>
            </div>
          </div>
        </div>

        <div className="glass-card operation-card" onClick={() => navigate('/deliveries')} role="link" tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && navigate('/deliveries')}>
          <div className="op-header">
            <h2 className="op-title">Delivery</h2>
            <FiArrowUpCircle style={{ color: 'var(--color-info)', fontSize: '1.5rem' }} />
          </div>
          <div className="op-stats">
            <div className="op-stat">
              <span className="stat-label">Late</span>
              <span className={`stat-value ${kpis.deliveryLate > 0 ? 'late' : ''}`}>{kpis.deliveryLate}</span>
            </div>
            <div className="op-stat">
              <span className="stat-label">Waiting</span>
              <span className={`stat-value ${kpis.deliveryWaiting > 0 ? 'waiting' : ''}`}>{kpis.deliveryWaiting}</span>
            </div>
            <div className="op-stat">
              <span className="stat-label">Operations</span>
              <span className="stat-value ops">{kpis.deliveryOps}</span>
            </div>
            <div className="op-stat">
              <span className="stat-label">To Deliver</span>
              <span className="stat-value">{kpis.toDeliver}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        <div className="glass-card chart-container">
          <h3 className="chart-title">Stock Levels</h3>
          <div style={{ height: 260 }}>
            <Bar data={stockChartData} options={chartOptions} />
          </div>
        </div>
        <div className="glass-card chart-container">
          <h3 className="chart-title">By Category</h3>
          <div style={{ height: 260 }}>
            <Doughnut data={categoryChartData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
        <h3 className="chart-title">Recent Activity</h3>
        {recentMoves.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><FiTrendingUp /></div>
            <div className="empty-title">No activity yet</div>
            <p>Stock movements will appear here.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Reference</th>
                <th>Product</th>
                <th>Qty</th>
                <th>From</th>
                <th>To</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentMoves.map(m => (
                <tr key={m.id} style={{ cursor: 'default' }}>
                  <td>
                    <span className={`badge ${m.type === 'IN' ? 'badge-done' : m.type === 'OUT' ? 'badge-cancelled' : m.type === 'TRANSFER' ? 'badge-ready' : 'badge-waiting'}`}>
                      {m.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{m.reference}</td>
                  <td>{m.productName}</td>
                  <td style={{ color: m.type === 'IN' ? 'var(--color-success)' : m.type === 'OUT' || m.quantity < 0 ? 'var(--color-danger)' : 'var(--text-primary)', fontWeight: 600 }}>
                    {m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : ''}{Math.abs(m.quantity)}
                  </td>
                  <td>{m.from}</td>
                  <td>{m.to}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{formatDateTime(m.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
