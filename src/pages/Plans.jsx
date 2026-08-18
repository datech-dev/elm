import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Wifi, Check, X, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

const PLAN_COLORS = ['#6366f1','#22d3ee','#f59e0b','#10b981','#ec4899','#8b5cf6','#f97316','#14b8a6'];
const EMPTY = { name: '', speed: '', dataLimit: 'Unlimited', validity: 'Monthly', price: '', gst: 18, type: 'FTTH', description: '', active: true, color: '#6366f1' };

function PlanModal({ open, onClose, initial, isEdit }) {
  const { addPlan, updatePlan } = useApp();
  const [form, setForm] = useState(initial || EMPTY);
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Plan name required';
    if (!form.speed || form.speed <= 0) e.speed = 'Valid speed required';
    if (!form.price || form.price <= 0) e.price = 'Valid price required';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (isEdit) { updatePlan(initial.id, form); toast('Plan updated', 'success'); }
    else { addPlan(form); toast('Plan created', 'success'); }
    onClose();
  };

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? 'Edit Plan' : 'New Internet Plan'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Plan Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Gold 100" />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                {['FTTH','Wireless','Leased Line'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Speed (Mbps) *</label>
              <input className="form-input" type="number" value={form.speed} onChange={e => set('speed', e.target.value)} placeholder="100" />
              {errors.speed && <span className="form-error">{errors.speed}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Data Limit</label>
              <input className="form-input" value={form.dataLimit} onChange={e => set('dataLimit', e.target.value)} placeholder="Unlimited or 100GB" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Price (₹) *</label>
              <input className="form-input" type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="799" />
              {errors.price && <span className="form-error">{errors.price}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Validity</label>
              <select className="form-select" value={form.validity} onChange={e => set('validity', e.target.value)}>
                {['Monthly','Quarterly','Semi-Annual','Annual'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief plan description..." rows={2} />
          </div>
          <div className="form-group">
            <label className="form-label">Card Color</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PLAN_COLORS.map(c => (
                <button key={c} onClick={() => set('color', c)} style={{
                  width: 28, height: 28, borderRadius: 6, background: c, border: form.color === c ? '2px solid white' : '2px solid transparent',
                  cursor: 'pointer', transition: 'var(--transition)',
                }} />
              ))}
            </div>
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.active} onChange={e => set('active', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
              <span className="form-label" style={{ marginBottom: 0 }}>Active (visible to customers)</span>
            </label>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save Changes' : 'Create Plan'}</button>
        </div>
      </div>
    </div>
  );
}

export default function Plans() {
  const { plans, customers, updatePlan, deletePlan } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [editPlan, setEditPlan] = useState(null);

  const getSubscriberCount = id => customers.filter(c => c.planId === id && c.status === 'Active').length;

  const gstAmount = (price, gst) => (price * gst / 100);
  const totalWithGst = (price, gst) => price + gstAmount(price, gst);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Plans & Packages</h1>
          <p className="page-header-sub">{plans.filter(p => p.active).length} active plans</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}>
          <Plus size={16} /> New Plan
        </button>
      </div>

      <div className="grid-3" style={{ gap: 20 }}>
        {plans.map(plan => {
          const subs = getSubscriberCount(plan.id);
          const gst = gstAmount(plan.price, plan.gst);
          return (
            <div key={plan.id} className="plan-card" style={{ '--plan-color': plan.color, opacity: plan.active ? 1 : 0.6 }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: plan.color, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>{plan.type}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 800 }}>{plan.name}</h3>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setEditPlan(plan)}><Edit2 size={13} /></button>
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => { deletePlan(plan.id); toast('Plan deleted', 'success'); }}><Trash2 size={13} /></button>
                </div>
              </div>

              {/* Speed */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <Zap size={20} color={plan.color} />
                <span className="plan-speed">{plan.speed}</span>
                <span style={{ fontSize: 16, color: 'var(--text-muted)' }}>Mbps</span>
              </div>

              {/* Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  ['Data', plan.dataLimit],
                  ['Validity', plan.validity],
                  ['GST (18%)', `₹${gst.toFixed(2)}`],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{k}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>

              <hr className="divider" />

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="plan-price">₹{plan.price}<small>/mo</small></div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>+GST: ₹{totalWithGst(plan.price, plan.gst).toFixed(2)}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: plan.color }}>{subs}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>subscribers</div>
                </div>
              </div>

              {/* Active toggle */}
              <button
                className={`btn ${plan.active ? 'btn-success' : 'btn-secondary'} btn-sm`}
                style={{ width: '100%' }}
                onClick={() => { updatePlan(plan.id, { active: !plan.active }); toast(`Plan ${plan.active ? 'deactivated' : 'activated'}`, 'success'); }}
              >
                {plan.active ? <><Check size={13} /> Active</> : <><X size={13} /> Inactive</>}
              </button>
            </div>
          );
        })}
      </div>

      <PlanModal open={addOpen} onClose={() => setAddOpen(false)} isEdit={false} />
      <PlanModal open={!!editPlan} onClose={() => setEditPlan(null)} initial={editPlan} isEdit={true} />
    </div>
  );
}
