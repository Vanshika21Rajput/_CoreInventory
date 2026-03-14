/**
 * @module Sidebar
 * @description Collapsible left sidebar navigation with links to all major sections.
 * Matches the Excalidraw design: Dashboard, Operations (submenu), Products, Move History, Settings, Profile.
 */
import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  FiGrid, FiPackage, FiArrowDownCircle, FiArrowUpCircle,
  FiRepeat, FiSliders, FiClock, FiSettings, FiChevronDown,
  FiChevronRight, FiMenu, FiBox, FiList
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

/**
 * Sidebar component — shows navigation links and user profile.
 * @param {{ collapsed: boolean, onToggle: Function }} props
 */
export default function Sidebar({ collapsed, onToggle }) {
  const { user } = useAuth();
  const location = useLocation();
  const [opsOpen, setOpsOpen] = useState(true);

  const isOpsActive = ['/receipts', '/deliveries', '/transfers', '/adjustments'].some(
    path => location.pathname.startsWith(path)
  );

  /** Returns initials from user name for the avatar */
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} role="navigation" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon" aria-hidden="true">
          <FiBox />
        </div>
        {!collapsed && <span className="logo-text">CoreInventory</span>}
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-nav">
        <div className="nav-section">
          {!collapsed && <div className="nav-section-title">Main</div>}

          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon"><FiGrid /></span>
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          {/* Operations — collapsible submenu */}
          <div>
            <button
              className={`nav-item ${isOpsActive ? 'active' : ''}`}
              onClick={() => setOpsOpen(prev => !prev)}
              style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', fontFamily: 'var(--font-family)' }}
              aria-expanded={opsOpen}
              aria-controls="ops-submenu"
            >
              <span className="nav-icon"><FiPackage /></span>
              {!collapsed && (
                <>
                  <span style={{ flex: 1 }}>Operations</span>
                  {opsOpen ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
                </>
              )}
            </button>
            {opsOpen && !collapsed && (
              <div id="ops-submenu" style={{ paddingLeft: '1rem' }}>
                <NavLink to="/operations" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon"><FiList /></span>
                  <span>All Operations</span>
                </NavLink>
                <NavLink to="/receipts" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon"><FiArrowDownCircle /></span>
                  <span>Receipts</span>
                </NavLink>
                <NavLink to="/deliveries" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon"><FiArrowUpCircle /></span>
                  <span>Delivery</span>
                </NavLink>
                <NavLink to="/transfers" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon"><FiRepeat /></span>
                  <span>Transfers</span>
                </NavLink>
                <NavLink to="/adjustments" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                  <span className="nav-icon"><FiSliders /></span>
                  <span>Adjustments</span>
                </NavLink>
              </div>
            )}
          </div>

          <NavLink to="/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon"><FiBox /></span>
            {!collapsed && <span>Products</span>}
          </NavLink>

          <NavLink to="/move-history" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon"><FiClock /></span>
            {!collapsed && <span>Move History</span>}
          </NavLink>
        </div>

        <div className="nav-section">
          {!collapsed && <div className="nav-section-title">Settings</div>}
          <NavLink to="/settings/warehouses" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon"><FiSettings /></span>
            {!collapsed && <span>Warehouses</span>}
          </NavLink>
        </div>
      </nav>

      {/* Footer — profile */}
      <div className="sidebar-footer">
        <NavLink to="/profile" style={{ textDecoration: 'none' }}>
          <div className="sidebar-profile">
            <div className="profile-avatar" aria-hidden="true">{initials}</div>
            {!collapsed && (
              <div className="profile-info">
                <div className="profile-name">{user?.name || 'User'}</div>
                <div className="profile-role">{user?.role || 'Member'}</div>
              </div>
            )}
          </div>
        </NavLink>
      </div>
    </aside>
  );
}
