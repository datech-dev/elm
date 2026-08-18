import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, MessageSquare, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

const STATUS_OPTS = ['All', 'Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITY_OPTS = ['All', 'High', 'Medium', 'Low'];
const CATEGORIES = ['No Internet', 'Slow Speed', 'ONU Issue', 'Cable Damage', 'Billing Issue', 'Installation', 'Other'];

const STATUS_MAP = { Open: 'danger', 'In Progress': 'warning', Resolved: 'success', Closed: 'gray' };
const PRIORITY_MAP = { High: 'danger', Medium: 'warning', Low: 'info' };
const SLA_HOURS = { High: 4, Medium: 8, Low: 24 };

function AddComplaintModal({ open, onClose }) {
  const { addComplaint, customers, staff } = useApp();
  const [form, setForm] = useState({ customerId: '', category: 'No Internet', description: '', priority: 'Medium', assignedTo: '', slaHours: 8 });
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const techStaff = staff.filter(s => s.role === 'Technician' || s.role === 'Support');
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.mobile.includes(search)
  ).slice(0, 8);
  const selectedCustomer = customers.find(c => c.id === form.customerId);

  const handleSubmit = () => {
    const e = {};
    if (!form.customerId) e.customerId = 'Select a customer';
    if (!form.description.trim()) e.description = 'Description required';
    if (Object.keys(e).length) { setErrors(e); return; }
    addComplaint(form);
    toast('Complaint raised', 'success');
    onClose();
  };

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-wide">
        <div className="modal-header"><h2>Raise New Complaint</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Customer *</label>
            <input className="form-input" value={selectedCustomer ? selectedCustomer.name : search}
              onChange={e => { setSearch(e.target.value); set('customerId', ''); }}
              placeholder="Search customer..."
            />
            {errors.customerId && <span className="form-error">{errors.customerId}</span>}
            {search && !form.customerId && (
              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, marginTop: 4, maxHeight: 160, overflowY: 'auto' }}>
                {filteredCustomers.map(c => (
                  <div key={c.id} onClick={() => { set('customerId', c.id); setSearch(c.name); }}
                    style={{ padding: '10px 14px', cursor: 'pointer', fontSize: 14 }}
                    onMouseEnter={e => e.currentTarget.style.background='var(--surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background=''}
                  >
                    {c.name} · <span style={{ color: 'var(--text-muted)' }}>{c.mobile}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={e => { set('priority', e.target.value); set('slaHours', SLA_HOURS[e.target.value]); }}>
                {['High', 'Medium', 'Low'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Assign To (Technician)</label>
            <select className="form-select" value={form.assignedTo} onChange={e => set('assignedTo', e.target.value)}>
              <option value="">-- Unassigned --</option>
              {techStaff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-textarea" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the issue..." rows={3} />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>
          <div style={{ background: 'var(--info-bg)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#93c5fd' }}>
            ⏱ SLA Target: {form.slaHours} hours for {form.priority} priority complaints
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>Raise Complaint</button>
        </div>
      </div>
    </div>
  );
}

export default function Complaints() {
  const { complaints, customers, staff } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [addOpen, setAddOpen] = useState(false);

  const filtered = complaints.filter(c => {
    const cust = customers.find(x => x.id === c.customerId);
    const matchSearch = cust?.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) || c.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchPriority = priorityFilter === 'All' || c.priority === priorityFilter;
    return matchSearch && matchStatus && matchPriority;
  }).sort((a, b) => {
    const pOrd = { High: 0, Medium: 1, Low: 2 };
    return pOrd[a.priority] - pOrd[b.priority];
  });

  const getElapsed = (createdAt) => {
    const hrs = Math.floor((new Date() - new Date(createdAt)) / 3600000);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const getTechName = id => staff.find(s => s.id === id)?.name || '—';

  const openCount = complaints.filter(c => c.status === 'Open').length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Complaints & Support</h1>
          <p className="page-header-sub">{openCount} open · {inProgressCount} in progress · {resolvedCount} resolved</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} />New Complaint</button>
      </div>

      {/* Status summary */}
      <div className="kpi-grid" style={{ marginBottom: 24, gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { label: 'Open', val: openCount, color: 'var(--danger)', bg: 'var(--danger-bg)' },
          { label: 'In Progress', val: inProgressCount, color: 'var(--warning)', bg: 'var(--warning-bg)' },
          { label: 'Resolved', val: resolvedCount, color: 'var(--success)', bg: 'var(--success-bg)' },
          { label: 'Total', val: complaints.length, color: 'var(--primary)', bg: 'var(--primary-glow)' },
        ].map(s => (
          <div key={s.label} className="kpi-card" style={{ '--card-color': s.color, '--icon-bg': s.bg, padding: '16px 20px' }}>
            <div className="kpi-value" style={{ fontSize: 26 }}>{s.val}</div>
            <div className="kpi-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <Search size={15} className="search-icon" />
          <input className="form-input search-input" placeholder="Search by customer, ticket ID or category..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="chips">
          {STATUS_OPTS.map(s => <button key={s} className={`chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>)}
        </div>
        <div className="chips">
          {PRIORITY_OPTS.map(p => <button key={p} className={`chip ${priorityFilter === p ? 'active' : ''}`} onClick={() => setPriorityFilter(p)}>{p}</button>)}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr><th>Ticket</th><th>Customer</th><th>Category</th><th>Priority</th><th>Status</th><th>Assigned To</th><th>Raised</th><th>SLA</th><th>Action</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No complaints found</td></tr>
            ) : filtered.map(c => {
              const cust = customers.find(x => x.id === c.customerId);
              const elapsed = Math.floor((new Date() - new Date(c.createdAt)) / 3600000);
              const slaBreach = c.status !== 'Resolved' && c.status !== 'Closed' && elapsed > (c.slaHours || 8);
              return (
                <tr key={c.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>{c.id}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar avatar-sm">{cust?.name?.[0] || 'U'}</div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{cust?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{c.category}</td>
                  <td><span className={`badge badge-${PRIORITY_MAP[c.priority] || 'gray'}`}>{c.priority}</span></td>
                  <td><span className={`badge badge-${STATUS_MAP[c.status] || 'gray'}`}>{c.status}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{getTechName(c.assignedTo)}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{getElapsed(c.createdAt)}</td>
                  <td>
                    {slaBreach ? (
                      <span style={{ color: 'var(--danger-light)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <AlertTriangle size={12} /> Breached
                      </span>
                    ) : c.status === 'Resolved' || c.status === 'Closed' ? (
                      <span style={{ color: 'var(--success-light)', fontSize: 12 }}>✓ Met</span>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(c.slaHours || 8) - elapsed}h left</span>
                    )}
                  </td>
                  <td>
                    <Link to={`/complaints/${c.id}`} className="btn btn-secondary btn-sm">View</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AddComplaintModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  );
}
