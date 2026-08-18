import React, { useState } from 'react';
import { Plus, Wifi, Server, Globe, Edit2, Trash2, Activity, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

const OLT_STATUSES = ['Online', 'Offline', 'Warning', 'Maintenance'];
const ONT_STATUSES = ['Active', 'Inactive', 'Spare', 'Faulty'];

function OltModal({ open, onClose, initial, isEdit }) {
  const { addOlt, updateOlt } = useApp();
  const [form, setForm] = useState(initial || { name: '', location: '', ipAddress: '', uplinkSpeed: '1 Gbps', ports: 4, activeOnus: 0, status: 'Online', model: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSubmit = () => {
    if (!form.name.trim()) { toast('OLT name required', 'error'); return; }
    if (isEdit) { updateOlt(initial.id, form); toast('OLT updated', 'success'); }
    else { addOlt(form); toast('OLT added', 'success'); }
    onClose();
  };
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><h2>{isEdit ? 'Edit OLT' : 'Add OLT'}</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">OLT Name *</label><input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="OLT-CBE-MAIN" /></div>
            <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Node location" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">IP Address</label><input className="form-input" value={form.ipAddress} onChange={e => set('ipAddress', e.target.value)} placeholder="192.168.1.1" /></div>
            <div className="form-group"><label className="form-label">Uplink Speed</label><select className="form-select" value={form.uplinkSpeed} onChange={e => set('uplinkSpeed', e.target.value)}>{['1 Gbps','10 Gbps','100 Gbps'].map(s=><option key={s}>{s}</option>)}</select></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Ports</label><input className="form-input" type="number" value={form.ports} onChange={e => set('ports', parseInt(e.target.value))} /></div>
            <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>{OLT_STATUSES.map(s=><option key={s}>{s}</option>)}</select></div>
          </div>
          <div className="form-group"><label className="form-label">Model</label><input className="form-input" value={form.model} onChange={e => set('model', e.target.value)} placeholder="e.g. Huawei MA5800-X7" /></div>
        </div>
        <div className="modal-footer"><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save' : 'Add OLT'}</button></div>
      </div>
    </div>
  );
}

function OntModal({ open, onClose, initial, isEdit }) {
  const { addOnt, updateOnt, customers } = useApp();
  const [form, setForm] = useState(initial || { serial: '', model: '', customerId: null, status: 'Spare', location: 'Warehouse' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSubmit = () => {
    if (!form.serial.trim()) { toast('Serial number required', 'error'); return; }
    if (isEdit) { updateOnt(initial.id, form); toast('ONT updated', 'success'); }
    else { addOnt(form); toast('ONT added', 'success'); }
    onClose();
  };
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><h2>{isEdit ? 'Edit ONT' : 'Add ONT/CPE'}</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">Serial Number *</label><input className="form-input" value={form.serial} onChange={e => set('serial', e.target.value)} placeholder="HW-ONT-001A" /></div>
            <div className="form-group"><label className="form-label">Model</label><input className="form-input" value={form.model} onChange={e => set('model', e.target.value)} placeholder="Huawei HG8245H" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>{ONT_STATUSES.map(s=><option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Assign to Customer</label>
              <select className="form-select" value={form.customerId || ''} onChange={e => set('customerId', e.target.value || null)}>
                <option value="">-- Unassigned --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e => set('location', e.target.value)} /></div>
        </div>
        <div className="modal-footer"><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save' : 'Add ONT'}</button></div>
      </div>
    </div>
  );
}

function IpPoolModal({ open, onClose, initial, isEdit }) {
  const { addIpPool, updateIpPool } = useApp();
  const [form, setForm] = useState(initial || { network: '', gateway: '', dns: '8.8.8.8', total: 254, used: 0, area: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const handleSubmit = () => {
    if (!form.network.trim()) { toast('Network required', 'error'); return; }
    if (isEdit) { updateIpPool(initial.id, form); toast('IP Pool updated', 'success'); }
    else { addIpPool(form); toast('IP Pool added', 'success'); }
    onClose();
  };
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><h2>{isEdit ? 'Edit IP Pool' : 'Add IP Pool'}</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">Network *</label><input className="form-input" value={form.network} onChange={e => set('network', e.target.value)} placeholder="192.168.10.0/24" /></div>
            <div className="form-group"><label className="form-label">Gateway</label><input className="form-input" value={form.gateway} onChange={e => set('gateway', e.target.value)} placeholder="192.168.10.1" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">DNS</label><input className="form-input" value={form.dns} onChange={e => set('dns', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Service Area</label><input className="form-input" value={form.area} onChange={e => set('area', e.target.value)} placeholder="Coimbatore North" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Total IPs</label><input className="form-input" type="number" value={form.total} onChange={e => set('total', parseInt(e.target.value))} /></div>
            <div className="form-group"><label className="form-label">Used IPs</label><input className="form-input" type="number" value={form.used} onChange={e => set('used', parseInt(e.target.value))} /></div>
          </div>
        </div>
        <div className="modal-footer"><button className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit}>{isEdit ? 'Save' : 'Add Pool'}</button></div>
      </div>
    </div>
  );
}

export default function Network() {
  const { olts, onts, ipPools, customers, deleteOlt, deleteOnt, deleteIpPool } = useApp();
  const [tab, setTab] = useState('olt');
  const [addOlt, setAddOlt] = useState(false);
  const [editOlt, setEditOlt] = useState(null);
  const [addOnt, setAddOnt] = useState(false);
  const [editOnt, setEditOnt] = useState(null);
  const [addIp, setAddIp] = useState(false);
  const [editIp, setEditIp] = useState(null);

  const statusColor = { Online: 'success', Offline: 'danger', Warning: 'warning', Maintenance: 'info', Active: 'success', Inactive: 'danger', Spare: 'info', Faulty: 'danger' };
  const getCustomerName = id => customers.find(c => c.id === id)?.name || '—';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Network Management</h1>
          <p className="page-header-sub">{olts.length} OLTs · {onts.length} ONTs · {ipPools.length} IP Pools</p>
        </div>
        {tab === 'olt' && <button className="btn btn-primary" onClick={() => setAddOlt(true)}><Plus size={16} />Add OLT</button>}
        {tab === 'ont' && <button className="btn btn-primary" onClick={() => setAddOnt(true)}><Plus size={16} />Add ONT/CPE</button>}
        {tab === 'ip' && <button className="btn btn-primary" onClick={() => setAddIp(true)}><Plus size={16} />Add IP Pool</button>}
      </div>

      {/* Summary KPIs */}
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 24 }}>
        <div className="kpi-card" style={{ '--card-color':'var(--success)','--icon-bg':'var(--success-bg)', padding:'16px 20px' }}>
          <div className="kpi-value" style={{fontSize:22}}>{olts.filter(o=>o.status==='Online').length}/{olts.length}</div>
          <div className="kpi-label">OLTs Online</div>
        </div>
        <div className="kpi-card" style={{ '--card-color':'var(--primary)','--icon-bg':'var(--primary-glow)', padding:'16px 20px' }}>
          <div className="kpi-value" style={{fontSize:22}}>{onts.filter(o=>o.status==='Active').length}</div>
          <div className="kpi-label">Active ONTs</div>
        </div>
        <div className="kpi-card" style={{ '--card-color':'var(--warning)','--icon-bg':'var(--warning-bg)', padding:'16px 20px' }}>
          <div className="kpi-value" style={{fontSize:22}}>{onts.filter(o=>o.status==='Spare').length}</div>
          <div className="kpi-label">Spare ONTs</div>
        </div>
        <div className="kpi-card" style={{ '--card-color':'var(--accent)','--icon-bg':'rgba(34,211,238,0.1)', padding:'16px 20px' }}>
          <div className="kpi-value" style={{fontSize:22}}>{ipPools.reduce((a,b)=>a+b.used,0)}/{ipPools.reduce((a,b)=>a+b.total,0)}</div>
          <div className="kpi-label">IPs Allocated</div>
        </div>
      </div>

      <div className="tabs">
        {[{k:'olt',l:'OLT Management'},{k:'ont',l:'ONT / CPE Inventory'},{k:'ip',l:'IP Pools'}].map(t => (
          <button key={t.k} className={`tab-btn ${tab===t.k?'active':''}`} onClick={()=>setTab(t.k)}>{t.l}</button>
        ))}
      </div>

      {/* OLT Table */}
      {tab === 'olt' && (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Name</th><th>Location</th><th>IP</th><th>Model</th><th>Uplink</th><th>Ports</th><th>Active ONUs</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {olts.map(o => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700 }}>{o.name}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{o.location}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{o.ipAddress}</td>
                  <td style={{ fontSize: 13 }}>{o.model}</td>
                  <td><span className="badge badge-cyan">{o.uplinkSpeed}</span></td>
                  <td style={{ textAlign: 'center' }}>{o.ports}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1, maxWidth: 80 }}>
                        <div className="progress-fill" style={{ width: `${Math.min((o.activeOnus / (o.ports * 32)) * 100, 100)}%` }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{o.activeOnus}</span>
                    </div>
                  </td>
                  <td><span className={`badge badge-${statusColor[o.status]||'gray'}`}><span className={`status-dot ${o.status==='Online'?'active':'gray'}`}/>{o.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setEditOlt(o)}><Edit2 size={13}/></button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => { deleteOlt(o.id); toast('OLT removed','success'); }}><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ONT Table */}
      {tab === 'ont' && (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Serial Number</th><th>Model</th><th>Customer</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {onts.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{o.serial}</td>
                  <td style={{ fontSize: 13 }}>{o.model}</td>
                  <td style={{ fontSize: 13 }}>{getCustomerName(o.customerId)}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{o.location}</td>
                  <td><span className={`badge badge-${statusColor[o.status]||'gray'}`}>{o.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setEditOnt(o)}><Edit2 size={13}/></button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => { deleteOnt(o.id); toast('ONT removed','success'); }}><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* IP Pool Table */}
      {tab === 'ip' && (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Network</th><th>Gateway</th><th>DNS</th><th>Service Area</th><th>Usage</th><th>Free IPs</th><th>Actions</th></tr></thead>
            <tbody>
              {ipPools.map(ip => {
                const pct = Math.round((ip.used/ip.total)*100);
                return (
                  <tr key={ip.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: 13, fontWeight: 700 }}>{ip.network}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{ip.gateway}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{ip.dns}</td>
                    <td>{ip.area}</td>
                    <td style={{ minWidth: 140 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${pct}%`, background: pct > 85 ? 'linear-gradient(90deg,var(--danger),var(--warning))' : undefined }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, color: pct > 85 ? 'var(--warning)' : 'var(--text-secondary)', minWidth: 36 }}>{pct}%</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{ip.used}/{ip.total} used</div>
                    </td>
                    <td style={{ fontWeight: 700, color: ip.total-ip.used < 20 ? 'var(--danger-light)' : 'var(--success-light)' }}>{ip.total - ip.used}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-icon btn-sm" onClick={() => setEditIp(ip)}><Edit2 size={13}/></button>
                        <button className="btn btn-danger btn-icon btn-sm" onClick={() => { deleteIpPool(ip.id); toast('IP Pool removed','success'); }}><Trash2 size={13}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <OltModal open={addOlt} onClose={() => setAddOlt(false)} isEdit={false} />
      <OltModal open={!!editOlt} onClose={() => setEditOlt(null)} initial={editOlt} isEdit={true} />
      <OntModal open={addOnt} onClose={() => setAddOnt(false)} isEdit={false} />
      <OntModal open={!!editOnt} onClose={() => setEditOnt(null)} initial={editOnt} isEdit={true} />
      <IpPoolModal open={addIp} onClose={() => setAddIp(false)} isEdit={false} />
      <IpPoolModal open={!!editIp} onClose={() => setEditIp(null)} initial={editIp} isEdit={true} />
    </div>
  );
}
