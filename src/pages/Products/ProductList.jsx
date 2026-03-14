/**
 * @module ProductList
 * @description Lists products with stock availability, search, and category filter.
 * Per Excalidraw: columns Product, Per Unit Cost, On Hand, Free to Use.
 * Users can update stock from here via edit/detail view.
 */
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch, FiEdit2, FiEye } from 'react-icons/fi';
import { useInventory } from '../../context/InventoryContext';
import { getStatusClass } from '../../utils/helpers';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function ProductList() {
  useDocumentTitle('Products');
  const { productsWithStock, categories } = useInventory();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  const filtered = useMemo(() => {
    return productsWithStock.filter(p => {
      const matchSearch = !search ||
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === 'All' || p.categoryId === categoryFilter;
      const matchStock = stockFilter === 'All' || p.stockStatus === stockFilter;
      return matchSearch && matchCat && matchStock;
    });
  }, [productsWithStock, search, categoryFilter, stockFilter]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Stock availability &amp; product catalog</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => navigate('/products/new')}>
            <FiPlus /> New Product
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input type="text" placeholder="Search by name or SKU..."
            value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Search products" />
        </div>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }}
          value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
          aria-label="Filter by category">
          <option value="All">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="form-select" style={{ width: 'auto', minWidth: 140 }}
          value={stockFilter} onChange={e => setStockFilter(e.target.value)}
          aria-label="Filter by stock status">
          <option value="All">All Stock</option>
          <option value="in-stock">In Stock</option>
          <option value="low-stock">Low Stock</option>
          <option value="out-of-stock">Out of Stock</option>
        </select>
      </div>

      <div className="glass-card" style={{ overflow: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>UoM</th>
              <th style={{ textAlign: 'right' }}>Per Unit Cost</th>
              <th style={{ textAlign: 'right' }}>On Hand</th>
              <th>Status</th>
              <th style={{ width: 80 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No products found.</td></tr>
            ) : filtered.map(p => {
              const cat = categories.find(c => c.id === p.categoryId);
              return (
                <tr key={p.id} onClick={() => navigate(`/products/${p.id}`)}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{p.sku}</td>
                  <td>{cat?.name || '—'}</td>
                  <td>{p.uom}</td>
                  <td style={{ textAlign: 'right' }}>₹{p.unitCost?.toLocaleString() || '—'}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{p.totalStock}</td>
                  <td>
                    <div className="stock-indicator">
                      <span className={`stock-dot ${p.stockStatus}`} />
                      <span style={{ fontSize: 'var(--font-xs)', textTransform: 'capitalize' }}>
                        {p.stockStatus.replace('-', ' ')}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn-icon btn-ghost" onClick={e => { e.stopPropagation(); navigate(`/products/${p.id}`); }} aria-label={`View ${p.name}`}><FiEye /></button>
                      <button className="btn-icon btn-ghost" onClick={e => { e.stopPropagation(); navigate(`/products/${p.id}/edit`); }} aria-label={`Edit ${p.name}`}><FiEdit2 /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
