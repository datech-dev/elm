import React, { useState } from 'react';
import { Save, Download, Upload, Building, Receipt, Shield, RefreshCw, Users, Plus, Edit2, Trash2, Key, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';

const SEED_SETTINGS_DEFAULT = {
  businessName: 'ELM Comms',
  tagline: 'Your Trusted Fiber ISP in Tamil Nadu',
  gstin: '33AAACE0000A1Z5',
  address: '15, Nehru Street, RS Puram, Coimbatore - 641002, Tamil Nadu',
  phone: '+91 98765 43210',
  email: 'support@elmcomms.in',
  website: 'www.elmcomms.in',
  gstRate: 18,
  cgst: 9,
  sgst: 9,
  invoicePrefix: 'ELM',
  dueDays: 15,
  lateFee: 50,
  currency: '₹',
};

const ROLES_LIST = ['Admin', 'Technician', 'Billing Agent', 'Support'];
const ROLE_COLORS = { Admin: 'purple', Technician: 'cyan', 'Billing Agent': 'warning', Support: 'success' };
const USER_EMPTY = { name: '', username: '', password: '', role: 'Technician', email: '', phone: '', active: true };

function UserModal({ open, onClose, initial, isEdit }) {
  const { addUser, updateUser, adminResetPassword } = useAuth();
  const [form, setForm] = useState(initial ? { ...initial, password: '' } : { ...USER_EMPTY });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name required';
    if (!form.username.trim()) e.username = 'Username required';
    if (!isEdit && !form.password) e.password = 'Password required';
    if (!isEdit && form.password && form.password.length < 6) e.password = 'Min. 6 characters';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (isEdit) {
      const upd = { name: form.name, username: form.username, role: form.role, email: form.email, phone: form.phone, active: form.active };
      updateUser(initial.id, upd);
      if (form.password && form.password.length >= 6) {
        adminResetPassword(initial.id, form.password);
      }
      toast('User updated', 'success');
    } else {
      addUser(form);
      toast('User created', 'success');
    }
    onClose();
  };

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit User' : 'Create User Account'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full name" />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Username *</label>
              <input className="form-input" value={form.username} onChange={e => set('username', e.target.value)} placeholder="login username" />
              {errors.username && <span className="form-error">{errors.username}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">{isEdit ? 'New Password' : 'Password *'}</label>
              <div className="login-input-wrap">
                <div className="login-input-toggle" onClick={() => setShowPwd(v => !v)}>
                  {showPwd ? <EyeOff size={15}/> : <Eye size={15}/>}
                </div>
                <input
                  className="form-input login-input login-input-pwd"
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  placeholder={isEdit ? 'Leave blank to keep current' : 'Min. 6 characters'}
                />
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)}>
                {ROLES_LIST.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="user@elmcomms.in" />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="10-digit mobile" maxLength={10} />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.active} onChange={e => set('active', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
            <span className="form-label" style={{ marginBottom: 0 }}>Account active</span>
          </label>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save Changes' : 'Create User'}</button>
        </div>
      </div>
    </div>
  );
}

export default function Settings() {
  const { settings, updateSettings, exportData, importData, customers, plans, invoices, complaints, staff, olts, onts, ipPools } = useApp();
  const { currentUser, users, deleteUser } = useAuth();
  const [tab, setTab] = useState('business');
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    toast('Settings saved!', 'success');
    setTimeout(() => setSaved(false), 2000);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        importData(data);
        toast('Data imported successfully!', 'success');
      } catch {
        toast('Invalid backup file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const totalRecords = customers.length + plans.length + invoices.length + complaints.length + staff.length + olts.length + onts.length + ipPools.length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="page-header-sub">Business configuration and data management</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          <Save size={15} />{saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>

      <div className="tabs">
        {[
          { k: 'business', l: 'Business Profile', icon: <Building size={14}/> },
          { k: 'billing', l: 'Billing & Tax', icon: <Receipt size={14}/> },
          { k: 'backup', l: 'Backup & Restore', icon: <Shield size={14}/> },
          ...(currentUser?.role === 'Admin' ? [{ k: 'users', l: 'User Accounts', icon: <Users size={14}/> }] : []),
        ].map(t => (
          <button key={t.k} className={`tab-btn ${tab===t.k?'active':''}`} onClick={()=>setTab(t.k)}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{t.icon}{t.l}</span>
          </button>
        ))}
      </div>

      {tab === 'business' && (
        <div style={{ maxWidth: 640 }}>
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Business Information</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Business Name</label>
                  <input className="form-input" value={form.businessName} onChange={e => set('businessName', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tagline</label>
                  <input className="form-input" value={form.tagline} onChange={e => set('tagline', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">GSTIN</label>
                <input className="form-input" value={form.gstin} onChange={e => set('gstin', e.target.value)} placeholder="33AAACE0000A1Z5" />
                <span className="form-hint">GST Identification Number for Tamil Nadu</span>
              </div>
              <div className="form-group">
                <label className="form-label">Registered Address</label>
                <textarea className="form-textarea" value={form.address} onChange={e => set('address', e.target.value)} rows={3} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Website</label>
                <input className="form-input" value={form.website} onChange={e => set('website', e.target.value)} />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn-primary" onClick={handleSave}><Save size={15}/>Save Changes</button>
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div style={{ maxWidth: 640 }}>
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>GST Configuration</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Total GST Rate (%)</label>
                  <input className="form-input" type="number" value={form.gstRate} onChange={e => { set('gstRate', parseInt(e.target.value)); set('cgst', parseInt(e.target.value)/2); set('sgst', parseInt(e.target.value)/2); }} />
                  <span className="form-hint">Standard rate for broadband services</span>
                </div>
                <div className="form-group">
                  <label className="form-label">CGST (%)</label>
                  <input className="form-input" type="number" value={form.cgst} onChange={e => set('cgst', parseFloat(e.target.value))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">SGST (%)</label>
                  <input className="form-input" type="number" value={form.sgst} onChange={e => set('sgst', parseFloat(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Currency Symbol</label>
                  <input className="form-input" value={form.currency} onChange={e => set('currency', e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Invoice Settings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Invoice Number Prefix</label>
                  <input className="form-input" value={form.invoicePrefix} onChange={e => set('invoicePrefix', e.target.value)} placeholder="ELM" />
                  <span className="form-hint">e.g. ELM → ELM2024001</span>
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Due (days)</label>
                  <input className="form-input" type="number" value={form.dueDays} onChange={e => set('dueDays', parseInt(e.target.value))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Late Payment Fee (₹)</label>
                <input className="form-input" type="number" value={form.lateFee} onChange={e => set('lateFee', parseInt(e.target.value))} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn-primary" onClick={handleSave}><Save size={15}/>Save Settings</button>
          </div>
        </div>
      )}

      {tab === 'backup' && (
        <div style={{ maxWidth: 640 }}>
          {/* Stats */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Data Overview</h3>
            <div className="grid-4" style={{ gap: 12 }}>
              {[
                { label: 'Customers', val: customers.length },
                { label: 'Plans', val: plans.length },
                { label: 'Invoices', val: invoices.length },
                { label: 'Complaints', val: complaints.length },
                { label: 'Staff', val: staff.length },
                { label: 'OLTs', val: olts.length },
                { label: 'ONTs', val: onts.length },
                { label: 'IP Pools', val: ipPools.length },
              ].map(s => (
                <div key={s.label} style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: '10px 14px', background: 'var(--surface-2)', borderRadius: 8, fontSize: 13, color: 'var(--text-muted)' }}>
              Total records: <strong style={{ color: 'var(--text-primary)' }}>{totalRecords}</strong>
            </div>
          </div>

          {/* Export */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Export Backup</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>Download all your data as a JSON file. Store it safely for disaster recovery.</p>
            <button className="btn btn-primary" onClick={exportData}><Download size={15}/>Download Backup (JSON)</button>
          </div>

          {/* Import */}
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Restore from Backup</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 4 }}>Upload a previously exported JSON backup to restore all data.</p>
            <div style={{ background: 'var(--warning-bg)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--warning-light)', marginBottom: 16 }}>
              ⚠️ This will overwrite all current data. Make sure to export first.
            </div>
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={15}/> Import Backup File
              <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
          </div>

          {/* Reset */}
          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8, color: 'var(--danger-light)' }}>Reset Demo Data</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>Clear localStorage and reload with fresh seed data.</p>
            <button className="btn btn-danger" onClick={() => {
              if (window.confirm('Reset all data to demo defaults? This cannot be undone.')) {
                localStorage.clear();
                window.location.reload();
              }
            }}><RefreshCw size={15}/>Reset to Demo Data</button>
          </div>
        </div>
      )}

      {tab === 'users' && currentUser?.role === 'Admin' && (
        <div style={{ maxWidth: 720 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>User Accounts</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{users.length} accounts · {users.filter(u=>u.active).length} active</p>
            </div>
            <button className="btn btn-primary" onClick={() => setAddUserOpen(true)}><Plus size={15}/>Add User</button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {users.map(u => {
              const hue = (u.name?.charCodeAt(0) || 0) * 7 % 360;
              const initials = u.name?.split(' ').map(w=>w[0]).slice(0,2).join('') || '?';
              const isSelf = u.id === currentUser.id;
              return (
                <div key={u.id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, opacity: u.active ? 1 : 0.55 }}>
                  <div className="avatar" style={{ background: `linear-gradient(135deg, hsl(${hue},70%,45%), hsl(${(hue+60)%360},60%,35%))`, borderRadius: 10, flexShrink: 0 }}>
                    {initials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</span>
                      {isSelf && <span style={{ fontSize: 10, background: 'var(--primary-glow)', color: 'var(--primary-light)', padding: '1px 7px', borderRadius: 20, border: '1px solid var(--primary)', fontWeight: 600 }}>You</span>}
                      {!u.active && <span className="badge badge-gray">Inactive</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                      <span className={`badge badge-${ROLE_COLORS[u.role] || 'gray'}`}>{u.role}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{u.username}</span>
                      {u.email && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setEditUser(u)} title="Edit">
                      <Edit2 size={13}/>
                    </button>
                    {!isSelf && (
                      <button className="btn btn-danger btn-icon btn-sm" title="Delete" onClick={() => {
                        if (window.confirm(`Delete user "${u.name}"? This cannot be undone.`)) {
                          deleteUser(u.id);
                          toast('User deleted', 'success');
                        }
                      }}>
                        <Trash2 size={13}/>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <UserModal open={addUserOpen} onClose={() => setAddUserOpen(false)} isEdit={false} />
          <UserModal open={!!editUser} onClose={() => setEditUser(null)} initial={editUser} isEdit={true} />
        </div>
      )}
    </div>
  );
}
