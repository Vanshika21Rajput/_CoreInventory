/**
 * @module AppLayout
 * @description Main application layout wrapper — renders Sidebar + Topbar + page content via Outlet.
 */
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(prev => !prev)}
      />
      <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Topbar onToggleSidebar={() => setSidebarCollapsed(prev => !prev)} />
        <main className="main-page" role="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
