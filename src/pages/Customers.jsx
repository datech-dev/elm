import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Search, Filter, Eye, Edit2, Trash2, Wifi, Phone, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

const STATUS_OPTS = ['All', 'Active', 'Suspended', 'Disconnected'];

const STATUS_BADGE = { Active: 'success', Suspended: 'warning', Disconnected: 'danger' };

const DISTRICTS = ['Coimbatore', 'Tirupur', 'Erode', 'Salem', 'Nilgiris', 'Pollachi'];

const EMPTY_FORM = { name: '', mobile: '', email: '', address: '', district: 'Coimbatore', pincode: '', planId: '', status: 'Active', installDate: new Date().toISOString().split('T')[0], ontSerial: '', aadhaar: '' };

function CustomerModal({ open, onClose, initial, isEdit }) {
  const { plans, addCustomer, updateCustomer } = useApp();
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.mobile || form.mobile.length < 10) e.mobile = 'Valid mobile required';
    if (!form.planId) e.planId = 'Select a plan';
    if (!form.installDate) e.installDate = 'Install date required';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (isEdit) { updateCustomer(initial.id, form); toast('Customer updated', 'success'); }
    else { addCustomer(form); toast('Customer added', 'success'); }
    onClose();
  };

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-wide">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Customer' : 'Add New Customer'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Customer name" />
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
              <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Aadhaar (masked)</label>
              <input className="form-input" value={form.aadhaar} onChange={e => set('aadhaar', e.target.value)} placeholder="XXXX-XXXX-1234" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Door no, Street, Area" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">District</label>
              <select className="form-select" value={form.district} onChange={e => set('district', e.target.value)}>
                {DISTRICTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Pincode</label>
              <input className="form-input" value={form.pincode} onChange={e => set('pincode', e.target.value)} placeholder="6-digit pincode" maxLength={6} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Internet Plan *</label>
              <select className="form-select" value={form.planId} onChange={e => set('planId', e.target.value)}>
                <option value="">-- Select Plan --</option>
                {plans.filter(p => p.active).map(p => (
                  <option key={p.id} value={p.id}>{p.name} — ₹{p.price}/mo ({p.speed} Mbps)</option>
                ))}
              </select>
              {errors.planId && <span className="form-error">{errors.planId}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {['Active', 'Suspended', 'Disconnected'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Installation Date *</label>
              <input className="form-input" type="date" value={form.installDate} onChange={e => set('installDate', e.target.value)} />
              {errors.installDate && <span className="form-error">{errors.installDate}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">ONT Serial Number</label>
              <input className="form-input" value={form.ontSerial} onChange={e => set('ontSerial', e.target.value)} placeholder="HW-ONT-001A" />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save Changes' : 'Add Customer'}</button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ customer, onClose, onConfirm }) {
  if (!customer) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header"><h2>Delete Customer</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)' }}>Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{customer.name}</strong>? This action cannot be undone.</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function Customers() {
  const { customers, plans, deleteCustomer } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addOpen, setAddOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile.includes(search) || c.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getPlan = id => plans.find(p => p.id === id);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p className="page-header-sub">{customers.filter(c=>c.status==='Active').length} active · {customers.length} total</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
            <UserPlus size={16} /> Add Customer
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <Search size={15} className="search-icon" />
          <input className="form-input search-input" placeholder="Search by name, mobile or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="chips">
          {STATUS_OPTS.map(s => (
            <button key={s} className={`chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Mobile</th>
              <th>Plan</th>
              <th>District</th>
              <th>Status</th>
              <th>Install Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No customers found</td></tr>
            ) : filtered.map(c => {
              const plan = getPlan(c.planId);
              return (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm">{c.name[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Phone size={13} color="var(--text-muted)" />{c.mobile}</span></td>
                  <td>
                    {plan ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Wifi size={13} color={plan.color} />
                        <span style={{ fontSize: 13 }}>{plan.name}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{plan.speed}M</span>
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                  </td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} color="var(--text-muted)" />{c.district}</span></td>
                  <td>
                    <span className={`badge badge-${STATUS_BADGE[c.status] || 'gray'}`}>
                      <span className={`status-dot ${c.status === 'Active' ? 'active' : c.status === 'Suspended' ? 'warning' : 'gray'}`} />
                      {c.status}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.installDate}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/customers/${c.id}`} className="btn btn-secondary btn-icon btn-sm" title="View"><Eye size={14} /></Link>
                      <button className="btn btn-secondary btn-icon btn-sm" title="Edit" onClick={() => setEditCustomer(c)}><Edit2 size={14} /></button>
                      <button className="btn btn-danger btn-icon btn-sm" title="Delete" onClick={() => setDeleteTarget(c)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <CustomerModal open={addOpen} onClose={() => setAddOpen(false)} isEdit={false} />
      <CustomerModal open={!!editCustomer} onClose={() => setEditCustomer(null)} initial={editCustomer} isEdit={true} />
      <DeleteModal customer={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={() => { deleteCustomer(deleteTarget.id); toast('Customer deleted', 'success'); }} />
    </div>
  );
}
