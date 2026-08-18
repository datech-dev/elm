import React, { useState } from 'react';
import { Save, Download, Upload, Building, Receipt, Bell, Shield, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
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

export default function Settings() {
  const { settings, updateSettings, exportData, importData, customers, plans, invoices, complaints, staff, olts, onts, ipPools } = useApp();
  const [tab, setTab] = useState('business');
  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);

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
    </div>
  );
}
