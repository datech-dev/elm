import React, { useState } from 'react';
import { Shield, Info, Save, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';

const PAGE_DEFS = [
  { path: '/', label: 'Dashboard', desc: 'Business overview & KPIs', icon: '📊', alwaysOn: true },
  { path: '/customers', label: 'Customers', desc: 'Subscriber management', icon: '👥' },
  { path: '/plans', label: 'Plans & Packages', desc: 'Internet plan catalog', icon: '📶' },
  { path: '/billing', label: 'Billing & Invoices', desc: 'GST invoices & payments', icon: '🧾' },
  { path: '/complaints', label: 'Complaints', desc: 'Support ticket management', icon: '💬' },
  { path: '/network', label: 'Network', desc: 'OLT, ONT & IP management', icon: '🔌' },
  { path: '/staff', label: 'Staff', desc: 'Employee management', icon: '🪪' },
  { path: '/reports', label: 'Reports', desc: 'Business analytics', icon: '📈' },
  { path: '/settings', label: 'Settings', desc: 'Business configuration', icon: '⚙️' },
  { path: '/roles', label: 'Roles & Permissions', desc: 'This page (Admin only)', icon: '🔐', adminOnly: true },
];

const ROLE_COLORS = {
  Admin: { bg: 'rgba(139,92,246,0.15)', text: '#c4b5fd', border: 'rgba(139,92,246,0.3)' },
  Technician: { bg: 'rgba(34,211,238,0.1)', text: '#67e8f9', border: 'rgba(34,211,238,0.25)' },
  'Billing Agent': { bg: 'rgba(245,158,11,0.12)', text: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  Support: { bg: 'rgba(16,185,129,0.12)', text: '#34d399', border: 'rgba(16,185,129,0.25)' },
};

function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      style={{
        width: 44, height: 24,
        borderRadius: 12,
        border: 'none',
        background: disabled ? 'rgba(99,102,241,0.5)' : checked ? 'var(--primary)' : 'var(--surface-3)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        position: 'relative',
        transition: 'background 0.2s ease',
        flexShrink: 0,
        boxShadow: checked && !disabled ? '0 0 8px var(--primary-glow)' : 'none',
      }}
      title={disabled ? 'Admin always has full access' : checked ? 'Click to revoke' : 'Click to grant'}
    >
      <span style={{
        position: 'absolute',
        top: 3, left: checked ? 23 : 3,
        width: 18, height: 18,
        borderRadius: '50%',
        background: 'white',
        transition: 'left 0.2s ease',
        boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
      }} />
    </button>
  );
}

export default function RolesPage() {
  const { roles, rolePermissions, updateRolePermissions } = useAuth();
  const nonAdminRoles = roles.filter(r => r !== 'Admin');

  // Local copy for editing
  const [localPerms, setLocalPerms] = useState(() => {
    const copy = {};
    nonAdminRoles.forEach(role => {
      copy[role] = { ...(rolePermissions[role] || {}) };
    });
    return copy;
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [saved, setSaved] = useState(false);

  const togglePerm = (role, path) => {
    setLocalPerms(prev => ({
      ...prev,
      [role]: { ...prev[role], [path]: !prev[role][path] },
    }));
    setHasChanges(true);
    setSaved(false);
  };

  const handleSave = () => {
    nonAdminRoles.forEach(role => {
      updateRolePermissions(role, localPerms[role]);
    });
    setHasChanges(false);
    setSaved(true);
    toast('Role permissions saved!', 'success');
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = (role) => {
    // Grant access to all pages for this role
    const allTrue = {};
    PAGE_DEFS.forEach(p => { allTrue[p.path] = true; });
    setLocalPerms(prev => ({ ...prev, [role]: allTrue }));
    setHasChanges(true);
  };

  const handleRevoke = (role) => {
    // Revoke all except dashboard and profile
    const minimal = {};
    PAGE_DEFS.forEach(p => {
      minimal[p.path] = p.path === '/' || p.path === '/profile';
    });
    setLocalPerms(prev => ({ ...prev, [role]: minimal }));
    setHasChanges(true);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Roles &amp; Permissions</h1>
          <p className="page-header-sub">Control which pages each role can access</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {hasChanges && (
            <span style={{ fontSize: 12, color: 'var(--warning-light)', background: 'var(--warning-bg)', padding: '5px 12px', borderRadius: 20, border: '1px solid rgba(245,158,11,0.25)' }}>
              Unsaved changes
            </span>
          )}
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!hasChanges}
          >
            {saved ? <><Check size={14} />Saved!</> : <><Save size={14} />Save Changes</>}
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '14px 18px', background: 'var(--info-bg)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 10, marginBottom: 28, fontSize: 13, color: '#93c5fd' }}>
        <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
        <span><strong>Admin</strong> always has full access and cannot be restricted. Toggle access for other roles using the switches below. Changes are applied immediately after saving.</span>
      </div>

      {/* Permission Matrix */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrapper" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: '35%' }}>Page</th>
                {/* Admin col */}
                <th style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: ROLE_COLORS.Admin.bg, color: ROLE_COLORS.Admin.text, border: `1px solid ${ROLE_COLORS.Admin.border}` }}>Admin</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 400 }}>Full access</span>
                  </div>
                </th>
                {/* Non-admin cols */}
                {nonAdminRoles.map(role => {
                  const c = ROLE_COLORS[role] || ROLE_COLORS.Support;
                  const allCount = PAGE_DEFS.filter(p => !p.adminOnly).length;
                  const grantedCount = PAGE_DEFS.filter(p => !p.adminOnly && localPerms[role]?.[p.path]).length;
                  return (
                    <th key={role} style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>{role}</span>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 400 }}>{grantedCount}/{allCount} pages</span>
                        <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
                          <button className="btn btn-sm btn-success" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => handleReset(role)}>All</button>
                          <button className="btn btn-sm btn-danger" style={{ padding: '2px 8px', fontSize: 10 }} onClick={() => handleRevoke(role)}>None</button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {PAGE_DEFS.map(page => {
                const isAdminOnly = page.adminOnly;
                return (
                  <tr key={page.path}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 20 }}>{page.icon}</span>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {page.label}
                            {page.alwaysOn && (
                              <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--text-muted)', fontWeight: 400 }}>always visible</span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{page.desc}</div>
                        </div>
                      </div>
                    </td>
                    {/* Admin cell — always on */}
                    <td style={{ textAlign: 'center' }}>
                      <Toggle checked={true} disabled={true} />
                    </td>
                    {/* Non-admin cells */}
                    {nonAdminRoles.map(role => {
                      const checked = isAdminOnly ? false : !!(localPerms[role]?.[page.path]);
                      return (
                        <td key={role} style={{ textAlign: 'center' }}>
                          {isAdminOnly ? (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>—</span>
                          ) : (
                            <Toggle
                              checked={checked}
                              disabled={page.alwaysOn}
                              onChange={() => togglePerm(role, page.path)}
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role summaries */}
      <div className="grid-3" style={{ marginTop: 24 }}>
        {nonAdminRoles.map(role => {
          const c = ROLE_COLORS[role] || ROLE_COLORS.Support;
          const granted = PAGE_DEFS.filter(p => !p.adminOnly && localPerms[role]?.[p.path]);
          return (
            <div key={role} className="card" style={{ borderTop: `3px solid ${c.text}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Shield size={16} style={{ color: c.text }} />
                <span style={{ fontWeight: 700, fontSize: 15 }}>{role}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
                Can access <strong style={{ color: c.text }}>{granted.length}</strong> page{granted.length !== 1 ? 's' : ''}:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {PAGE_DEFS.filter(p => !p.adminOnly).map(p => {
                  const has = !!(localPerms[role]?.[p.path]);
                  return (
                    <div key={p.path} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                      <span style={{ color: has ? c.text : 'var(--text-muted)', fontSize: 11 }}>{has ? '✓' : '✗'}</span>
                      <span style={{ color: has ? 'var(--text-primary)' : 'var(--text-muted)' }}>{p.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
