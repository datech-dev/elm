import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Wifi, FileText, MessageSquare,
  Network, UserCheck, BarChart3, Settings, Menu, Bell,
  Search, ChevronLeft, Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV = [
  { label: 'Main', items: [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  ]},
  { label: 'Business', items: [
    { path: '/customers', icon: Users, label: 'Customers' },
    { path: '/plans', icon: Wifi, label: 'Plans & Packages' },
    { path: '/billing', icon: FileText, label: 'Billing & Invoices' },
    { path: '/complaints', icon: MessageSquare, label: 'Complaints', badge: true },
  ]},
  { label: 'Operations', items: [
    { path: '/network', icon: Network, label: 'Network' },
    { path: '/staff', icon: UserCheck, label: 'Staff' },
  ]},
  { label: 'Insights', items: [
    { path: '/reports', icon: BarChart3, label: 'Reports' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]},
];

const PAGE_META = {
  '/': { title: 'Dashboard', sub: 'Business overview & KPIs' },
  '/customers': { title: 'Customers', sub: 'Manage subscriber accounts' },
  '/plans': { title: 'Plans & Packages', sub: 'Internet plan catalog' },
  '/billing': { title: 'Billing & Invoices', sub: 'GST invoices & payments' },
  '/complaints': { title: 'Complaints & Support', sub: 'Ticket management' },
  '/network': { title: 'Network Management', sub: 'OLT, ONT & IP management' },
  '/staff': { title: 'Staff Management', sub: 'Employees & technicians' },
  '/reports': { title: 'Reports & Analytics', sub: 'Business intelligence' },
  '/settings': { title: 'Settings', sub: 'Business configuration' },
};

export default function Layout() {
  const { complaints, sidebarOpen, setSidebarOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const openComplaints = complaints.filter(c => c.status === 'Open' || c.status === 'In Progress').length;

  const pathKey = '/' + location.pathname.split('/')[1];
  const meta = PAGE_META[pathKey] || { title: 'ELM Comms', sub: '' };

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, backdropFilter: 'blur(4px)' }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${!sidebarOpen ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Zap size={20} color="white" />
          </div>
          <div className="sidebar-logo-text">
            <h2>ELM Comms</h2>
            <span>ISP Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section-label">{section.label}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={`sidebar-item ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                    title={!sidebarOpen ? item.label : undefined}
                  >
                    <span className="sidebar-icon"><Icon size={18} /></span>
                    <span className="sidebar-label">{item.label}</span>
                    {item.badge && openComplaints > 0 && (
                      <span className="sidebar-badge">{openComplaints}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            className="sidebar-item"
            style={{ width: '100%', background: 'none', border: 'none', color: 'var(--text-secondary)' }}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <span className="sidebar-icon">
              <ChevronLeft size={18} style={{ transform: sidebarOpen ? 'none' : 'rotate(180deg)', transition: 'var(--transition)' }} />
            </span>
            <span className="sidebar-label">Collapse</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={`main-content ${!sidebarOpen ? 'collapsed' : ''}`}>
        {/* Header */}
        <header className={`header ${!sidebarOpen ? 'collapsed' : ''}`}>
          <button className="header-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu size={18} />
          </button>
          <div className="header-title">
            <h1>{meta.title}</h1>
            {meta.sub && <p>{meta.sub}</p>}
          </div>
          <div className="header-actions">
            <button className="header-btn">
              <Search size={16} />
            </button>
            <button className="header-btn">
              <Bell size={16} />
              {openComplaints > 0 && <span className="dot" />}
            </button>
            <div className="header-avatar" title="Admin">A</div>
          </div>
        </header>

        {/* Page content */}
        <main className="page-wrapper">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
