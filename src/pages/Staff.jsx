import React, { useState } from 'react';
import { Plus, Edit2, Trash2, UserCheck, Phone, Mail, MapPin, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

const ROLES = ['Admin', 'Technician', 'Billing Agent', 'Support'];
const ROLE_COLORS = { Admin: 'purple', Technician: 'cyan', 'Billing Agent': 'warning', Support: 'info' };
const AREAS = ['All Areas', 'Coimbatore North', 'Coimbatore South', 'Saravanampatti', 'Tirupur', 'Pollachi', 'Erode'];

const EMPTY = { name: '', mobile: '', email: '', role: 'Technician', area: 'Coimbatore North', joinDate: new Date().toISOString().split('T')[0], active: true };

function StaffModal({ open, onClose, initial, isEdit }) {
  const { addStaff, updateStaff } = useApp();
  const [form, setForm] = useState(initial || EMPTY);
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name required';
    if (!form.mobile || form.mobile.length < 10) e.mobile = 'Valid mobile required';
    if (Object.keys(e).length) { setErrors(e); return; }
    if (isEdit) { updateStaff(initial.id, form); toast('Staff updated', 'success'); }
    else { addStaff(form); toast('Staff added', 'success'); }
    onClose();
  };

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><h2>{isEdit ? 'Edit Staff' : 'Add Staff Member'}</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Staff name" />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Mobile *</label>
              <input className="form-input" value={form.mobile} onChange={e => set('mobile', e.target.value)} placeholder="10-digit mobile" maxLength={10} />
              {errors.mobile && <span className="form-error">{errors.mobile}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="staff@elmcomms.in" />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Area Assigned</label>
              <select className="form-select" value={form.area} onChange={e => set('area', e.target.value)}>
                {AREAS.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Joining Date</label>
              <input className="form-input" type="date" value={form.joinDate} onChange={e => set('joinDate', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.active} onChange={e => set('active', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
              <span className="form-label" style={{ marginBottom: 0 }}>Active employee</span>
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save Changes' : 'Add Staff'}</button>
        </div>
      </div>
    </div>
  );
}

export default function Staff() {
  const { staff, complaints, deleteStaff } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [editStaff, setEditStaff] = useState(null);
  const [tab, setTab] = useState('all');

  const filteredStaff = tab === 'all' ? staff : staff.filter(s => s.role === 'Technician' || s.role === 'Support');

  const getStats = (staffId) => {
    const assigned = complaints.filter(c => c.assignedTo === staffId);
    const open = assigned.filter(c => c.status === 'Open' || c.status === 'In Progress').length;
    const resolved = assigned.filter(c => c.status === 'Resolved').length;
    return { open, resolved, total: assigned.length };
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Staff Management</h1>
          <p className="page-header-sub">{staff.filter(s=>s.active).length} active members</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} />Add Staff</button>
      </div>

      {/* Role breakdown */}
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 24 }}>
        {ROLES.map(role => (
          <div key={role} className="kpi-card" style={{ '--card-color': 'var(--primary)', '--icon-bg': 'var(--primary-glow)', padding: '16px 20px' }}>
            <div className="kpi-value" style={{ fontSize: 26 }}>{staff.filter(s => s.role === role).length}</div>
            <div className="kpi-label">{role}s</div>
          </div>
        ))}
      </div>

      <div className="tabs">
        <button className={`tab-btn ${tab==='all'?'active':''}`} onClick={()=>setTab('all')}>All Staff</button>
        <button className={`tab-btn ${tab==='tech'?'active':''}`} onClick={()=>setTab('tech')}>Technicians</button>
      </div>

      <div className="grid-3" style={{ gap: 20 }}>
        {filteredStaff.map(s => {
          const stats = getStats(s.id);
          return (
            <div key={s.id} className="card" style={{ opacity: s.active ? 1 : 0.6 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="avatar avatar-lg" style={{ background: `linear-gradient(135deg, hsl(${s.name.charCodeAt(0)*7%360}, 70%, 50%), hsl(${s.name.charCodeAt(1)*11%360}, 60%, 40%))` }}>
                    {s.name[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</div>
                    <span className={`badge badge-${ROLE_COLORS[s.role] || 'gray'}`} style={{ marginTop: 4 }}>{s.role}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setEditStaff(s)}><Edit2 size={13}/></button>
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => { deleteStaff(s.id); toast('Staff removed','success'); }}><Trash2 size={13}/></button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {s.mobile && <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={12} />{s.mobile}</div>}
                {s.email && <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={12} />{s.email}</div>}
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={12} />{s.area}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={12} />Joined {s.joinDate}</div>
              </div>

              {(s.role === 'Technician' || s.role === 'Support') && (
                <div style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Ticket Stats</div>
                  <div style={{ display: 'flex', gap: 16 }}>
                    {[
                      { label: 'Open', val: stats.open, color: 'var(--danger-light)' },
                      { label: 'Resolved', val: stats.resolved, color: 'var(--success-light)' },
                      { label: 'Total', val: stats.total, color: 'var(--text-secondary)' },
                    ].map(st => (
                      <div key={st.label} style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: st.color }}>{st.val}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{st.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className={`status-dot ${s.active ? 'active' : 'gray'}`} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
          );
        })}
      </div>

      <StaffModal open={addOpen} onClose={() => setAddOpen(false)} isEdit={false} />
      <StaffModal open={!!editStaff} onClose={() => setEditStaff(null)} initial={editStaff} isEdit={true} />
    </div>
  );
}
