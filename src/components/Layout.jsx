import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Wifi, FileText, MessageSquare,
  Network, UserCheck, BarChart3, Settings, Menu, Bell,
  ChevronLeft, Zap, Shield, User, LogOut, ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const NAV_SECTIONS = [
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
    { path: '/roles', icon: Shield, label: 'Roles & Permissions' },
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
  '/profile': { title: 'My Profile', sub: 'Account settings' },
  '/roles': { title: 'Roles & Permissions', sub: 'Access control management' },
};

const ROLE_COLORS = {
  Admin: '#c4b5fd',
  Technician: '#67e8f9',
  'Billing Agent': '#fbbf24',
  Support: '#34d399',
};

export default function Layout() {
  const { complaints, sidebarOpen, setSidebarOpen } = useApp();
  const { currentUser, canAccess, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const userMenuRef = useRef(null);

  const openComplaints = complaints.filter(c => c.status === 'Open' || c.status === 'In Progress').length;
  const pathKey = '/' + location.pathname.split('/')[1];
  const meta = PAGE_META[pathKey] || { title: 'ELM Comms', sub: '' };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
  };

  const initials = currentUser?.name?.split(' ').map(w => w[0]).slice(0, 2).join('') || 'U';
  const hue = (currentUser?.name?.charCodeAt(0) || 0) * 7 % 360;
  const roleColor = ROLE_COLORS[currentUser?.role] || 'var(--primary-light)';

  // Filter nav sections — only show items the user can access
  const filteredSections = NAV_SECTIONS.map(section => ({
    ...section,
    items: section.items.filter(item => canAccess(item.path)),
  })).filter(section => section.items.length > 0);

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
          {filteredSections.map((section) => (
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

        {/* Sidebar user info */}
        <div className="sidebar-user" style={{ padding: '12px 10px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          <NavLink
            to="/profile"
            className={`sidebar-item ${location.pathname === '/profile' ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
            title={!sidebarOpen ? currentUser?.name : undefined}
            style={{ marginBottom: 0 }}
          >
            <span className="sidebar-icon">
              <div style={{
                width: 20, height: 20, borderRadius: 6,
                background: `hsl(${hue},70%,45%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 9, fontWeight: 800, color: 'white',
              }}>
                {initials}
              </div>
            </span>
            <div className="sidebar-label" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{currentUser?.name}</span>
              <span style={{ fontSize: 11, color: roleColor }}>{currentUser?.role}</span>
            </div>
          </NavLink>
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
            <button className="header-btn" title="Notifications">
              <Bell size={16} />
              {openComplaints > 0 && <span className="dot" />}
            </button>

            {/* User avatar dropdown */}
            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button
                className="header-user-btn"
                onClick={() => setUserMenuOpen(v => !v)}
                title={currentUser?.name}
              >
                <div
                  className="header-avatar"
                  style={{ background: `linear-gradient(135deg, hsl(${hue},70%,45%), hsl(${(hue+60)%360},65%,35%))` }}
                >
                  {initials}
                </div>
                <div className="header-user-info">
                  <span className="header-user-name">{currentUser?.name?.split(' ')[0]}</span>
                  <span className="header-user-role" style={{ color: roleColor }}>{currentUser?.role}</span>
                </div>
                <ChevronDown size={14} style={{ color: 'var(--text-muted)', transform: userMenuOpen ? 'rotate(180deg)' : 'none', transition: 'var(--transition)' }} />
              </button>

              {/* Dropdown menu */}
              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{currentUser?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{currentUser?.username}</div>
                    <span className="user-dropdown-role" style={{ background: roleColor + '22', color: roleColor, border: `1px solid ${roleColor}44` }}>
                      {currentUser?.role}
                    </span>
                  </div>
                  <div className="user-dropdown-divider" />
                  <button
                    className="user-dropdown-item"
                    onClick={() => { navigate('/profile'); setUserMenuOpen(false); }}
                  >
                    <User size={14} /> My Profile
                  </button>
                  {canAccess('/roles') && (
                    <button
                      className="user-dropdown-item"
                      onClick={() => { navigate('/roles'); setUserMenuOpen(false); }}
                    >
                      <Shield size={14} /> Roles & Permissions
                    </button>
                  )}
                  <div className="user-dropdown-divider" />
                  <button className="user-dropdown-item user-dropdown-logout" onClick={handleLogout}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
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
