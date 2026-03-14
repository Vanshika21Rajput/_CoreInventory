/**
 * @module Topbar
 * @description Top navigation bar with breadcrumbs, global search, notification bell, and profile dropdown.
 */
import { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiSearch, FiBell, FiMenu, FiUser, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';

/**
 * Map route paths to readable breadcrumb labels.
 * @param {string} pathname 
 * @returns {{ section: string, page: string }}
 */
function getBreadcrumb(pathname) {
  const map = {
    '/dashboard': { section: 'Main', page: 'Dashboard' },
    '/products': { section: 'Main', page: 'Products' },
    '/receipts': { section: 'Operations', page: 'Receipts' },
    '/deliveries': { section: 'Operations', page: 'Delivery' },
    '/transfers': { section: 'Operations', page: 'Transfers' },
    '/adjustments': { section: 'Operations', page: 'Adjustments' },
    '/move-history': { section: 'Main', page: 'Move History' },
    '/settings/warehouses': { section: 'Settings', page: 'Warehouses' },
    '/profile': { section: 'Account', page: 'My Profile' },
  };
  // Handle dynamic routes like /receipts/new, /products/abc
  const base = '/' + pathname.split('/').filter(Boolean).slice(0, 2).join('/');
  const baseSimple = '/' + pathname.split('/').filter(Boolean)[0];
  return map[pathname] || map[base] || map[baseSimple] || { section: '', page: 'Page' };
}

/**
 * Topbar component.
 * @param {{ onToggleSidebar: Function }} props
 */
export default function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { stockAlerts } = useInventory();
  const location = useLocation();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const breadcrumb = getBreadcrumb(location.pathname);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <header className="topbar" role="banner">
      <div className="topbar-left">
        <button
          className="btn-icon btn-ghost"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar navigation"
        >
          <FiMenu />
        </button>
        <div className="breadcrumb" aria-label="Breadcrumb">
          <span>{breadcrumb.section}</span>
          <span className="breadcrumb-sep">/</span>
          <span className="breadcrumb-current">{breadcrumb.page}</span>
        </div>
      </div>

      <div className="topbar-right">
        {/* Notification Bell */}
        <div className="notification-btn" ref={notifRef} style={{ position: 'relative' }}>
          <button
            className="btn-icon btn-ghost"
            onClick={() => setShowNotifications(prev => !prev)}
            aria-label={`Notifications${stockAlerts.length > 0 ? ` — ${stockAlerts.length} alerts` : ''}`}
            aria-expanded={showNotifications}
          >
            <FiBell />
            {stockAlerts.length > 0 && <span className="notification-dot" aria-hidden="true" />}
          </button>

          {showNotifications && (
            <div className="notification-panel" role="dialog" aria-label="Notifications">
              <div className="notification-header">
                Low Stock Alerts ({stockAlerts.length})
              </div>
              {stockAlerts.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>
                  No alerts at this time.
                </div>
              ) : (
                stockAlerts.map(alert => (
                  <div
                    key={alert.id}
                    className="notification-item"
                    onClick={() => { navigate(`/products/${alert.id}`); setShowNotifications(false); }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && navigate(`/products/${alert.id}`)}
                  >
                    <div
                      className="notif-icon"
                      style={{
                        background: alert.stockStatus === 'out-of-stock' ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)',
                        color: alert.stockStatus === 'out-of-stock' ? 'var(--color-danger)' : 'var(--color-warning)',
                      }}
                    >
                      !
                    </div>
                    <div>
                      <div className="notif-text">
                        <strong>{alert.name}</strong> — {alert.stockStatus === 'out-of-stock' ? 'Out of Stock' : `Low Stock (${alert.totalStock} left)`}
                      </div>
                      <div className="notif-time">SKU: {alert.sku}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="profile-dropdown" ref={profileRef}>
          <button
            className="btn-ghost"
            onClick={() => setShowProfile(prev => !prev)}
            aria-label="User menu"
            aria-expanded={showProfile}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.5rem' }}
          >
            <div className="profile-avatar" style={{ width: 28, height: 28, minWidth: 28, fontSize: '0.7rem' }}>
              {initials}
            </div>
          </button>

          {showProfile && (
            <div className="profile-dropdown-menu" role="menu">
              <button className="dropdown-item" role="menuitem" onClick={() => { navigate('/profile'); setShowProfile(false); }}>
                <FiUser /> My Profile
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-item" role="menuitem" onClick={() => { logout(); navigate('/login'); }}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
