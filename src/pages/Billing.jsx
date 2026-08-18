import React, { useState, useMemo } from 'react';
import { Plus, Search, Printer, CheckCircle, AlertCircle, Clock, IndianRupee, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';
import { format, addDays, isBefore, parseISO } from 'date-fns';

const STATUS_OPTS = ['All', 'Paid', 'Unpaid', 'Overdue'];
const STATUS_MAP = { Paid: 'success', Unpaid: 'info', Overdue: 'danger', Partial: 'warning' };
const PAY_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque'];

function GenerateModal({ open, onClose }) {
  const { customers, plans, invoices, addInvoice, settings } = useApp();
  const [custId, setCustId] = useState('');
  const [search, setSearch] = useState('');
  const today = format(new Date(), 'yyyy-MM-dd');
  const dueDate = format(addDays(new Date(), settings.dueDays || 15), 'yyyy-MM-dd');
  const month = format(new Date(), 'MMM yyyy');

  const filtered = customers.filter(c =>
    c.status === 'Active' && (c.name.toLowerCase().includes(search.toLowerCase()) || c.mobile.includes(search))
  );
  const cust = customers.find(c => c.id === custId);
  const plan = plans.find(p => p.id === cust?.planId);
  const gstAmt = plan ? plan.price * (settings.gstRate || 18) / 100 : 0;
  const total = plan ? plan.price + gstAmt : 0;

  const handleGenerate = () => {
    if (!custId || !plan) { toast('Select a customer with a plan', 'error'); return; }
    addInvoice({
      customerId: custId,
      planId: plan.id,
      amount: plan.price,
      gst: gstAmt,
      total,
      status: 'Unpaid',
      issueDate: today,
      dueDate,
      paidDate: null,
      payMode: null,
      ref: null,
      month,
    });
    toast('Invoice generated!', 'success');
    onClose();
  };

  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><h2>Generate Invoice</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Search Customer</label>
            <input className="form-input" value={search} onChange={e => { setSearch(e.target.value); setCustId(''); }} placeholder="Name or mobile..." />
          </div>
          {search && !custId && (
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8, maxHeight: 180, overflowY: 'auto' }}>
              {filtered.map(c => (
                <div key={c.id} onClick={() => { setCustId(c.id); setSearch(c.name); }}
                  style={{ padding: '10px 14px', cursor: 'pointer', transition: 'var(--transition)', fontSize: 14 }}
                  onMouseEnter={e => e.currentTarget.style.background='var(--surface-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background=''}
                >
                  <strong>{c.name}</strong> <span style={{ color: 'var(--text-muted)' }}>· {c.mobile}</span>
                </div>
              ))}
              {filtered.length === 0 && <div style={{ padding: 14, color: 'var(--text-muted)', fontSize: 13 }}>No customers found</div>}
            </div>
          )}
          {cust && plan && (
            <div className="info-panel">
              {[
                ['Customer', cust.name],
                ['Mobile', cust.mobile],
                ['Plan', `${plan.name} (${plan.speed} Mbps)`],
                ['Base Amount', `₹${plan.price}`],
                ['CGST (9%)', `₹${(plan.price * 0.09).toFixed(2)}`],
                ['SGST (9%)', `₹${(plan.price * 0.09).toFixed(2)}`],
                ['Total', `₹${total.toFixed(2)}`],
                ['Issue Date', today],
                ['Due Date', dueDate],
              ].map(([k, v]) => (
                <div key={k} className="info-row">
                  <span className="info-key">{k}</span>
                  <span className="info-val" style={k === 'Total' ? { color: 'var(--success-light)', fontSize: 16, fontWeight: 800 } : {}}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleGenerate} disabled={!cust || !plan}>Generate Invoice</button>
        </div>
      </div>
    </div>
  );
}

function PayModal({ invoice, onClose }) {
  const { updateInvoice, customers, plans, settings } = useApp();
  const [mode, setMode] = useState('UPI');
  const [ref, setRef] = useState('');
  const cust = customers.find(c => c.id === invoice?.customerId);
  const plan = plans.find(p => p.id === invoice?.planId);

  const handlePay = () => {
    updateInvoice(invoice.id, {
      status: 'Paid',
      paidDate: format(new Date(), 'yyyy-MM-dd'),
      payMode: mode,
      ref: ref || `${mode.toUpperCase().replace(' ','')}${Date.now().toString().slice(-6)}`,
    });
    toast('Payment recorded!', 'success');
    onClose();
  };

  if (!invoice) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header"><h2>Record Payment</h2><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          <div className="info-panel">
            {[
              ['Invoice', invoice.id],
              ['Customer', cust?.name || '—'],
              ['Amount Due', `₹${invoice.total?.toFixed(2)}`],
              ['Due Date', invoice.dueDate],
            ].map(([k, v]) => (
              <div key={k} className="info-row"><span className="info-key">{k}</span><span className="info-val">{v}</span></div>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label">Payment Mode</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PAY_MODES.map(m => (
                <button key={m} className={`chip ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>{m}</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reference / Transaction ID</label>
            <input className="form-input" value={ref} onChange={e => setRef(e.target.value)} placeholder="UPI ref, bank tx ID..." />
            <span className="form-hint">Leave blank to auto-generate</span>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handlePay}><CheckCircle size={15} /> Mark as Paid</button>
        </div>
      </div>
    </div>
  );
}

function PrintInvoice({ invoice, customer, plan, settings, onClose }) {
  if (!invoice) return null;
  const gst18 = invoice.gst || 0;
  const cgst = (gst18 / 2).toFixed(2);
  const sgst = (gst18 / 2).toFixed(2);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-wide" style={{ maxWidth: 680 }}>
        <div className="modal-header no-print">
          <h2>Invoice Preview</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => window.print()}><Printer size={14} /> Print / Download</button>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
        </div>
        <div className="modal-body invoice-print" style={{ fontFamily: 'var(--font)' }}>
          {/* Business Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, paddingBottom: 20, borderBottom: '2px solid var(--border)' }}>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 900, color: 'var(--primary-light)' }}>{settings.businessName}</h2>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, maxWidth: 260 }}>{settings.address}</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>📞 {settings.phone} | ✉ {settings.email}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>GSTIN: {settings.gstin}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text-primary)' }}>INVOICE</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{invoice.id}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>
                <div>Issue: {invoice.issueDate}</div>
                <div>Due: <span style={{ color: 'var(--warning-light)' }}>{invoice.dueDate}</span></div>
              </div>
            </div>
          </div>
          {/* Customer */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 8 }}>Bill To</div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{customer?.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{customer?.mobile} | {customer?.email}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{customer?.address}, {customer?.district} - {customer?.pincode}</div>
          </div>
          {/* Line Items */}
          <div className="table-wrapper" style={{ marginBottom: 24 }}>
            <table>
              <thead><tr><th>Description</th><th>Period</th><th>Rate</th><th>Amount</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>{plan?.name}</strong><br/><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{plan?.speed} Mbps | {plan?.dataLimit} | {plan?.type}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{invoice.month}</td>
                  <td>₹{invoice.amount}</td>
                  <td style={{ fontWeight: 700 }}>₹{invoice.amount}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {/* Totals */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ width: 260 }}>
              {[
                ['Subtotal', `₹${invoice.amount}`],
                [`CGST (${settings.cgst || 9}%)`, `₹${cgst}`],
                [`SGST (${settings.sgst || 9}%)`, `₹${sgst}`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-light)', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span><span>{v}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: 18, fontWeight: 800 }}>
                <span>Total</span><span style={{ color: 'var(--success-light)' }}>₹{invoice.total?.toFixed(2)}</span>
              </div>
              {invoice.status === 'Paid' && (
                <div style={{ background: 'var(--success-bg)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: 'var(--success-light)', textAlign: 'center', marginTop: 8 }}>
                  ✓ PAID via {invoice.payMode} on {invoice.paidDate}
                </div>
              )}
            </div>
          </div>
          <div style={{ marginTop: 32, paddingTop: 16, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
            Thank you for choosing {settings.businessName}! For support: {settings.phone}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Billing() {
  const { invoices, customers, plans, settings } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [genOpen, setGenOpen] = useState(false);
  const [payInv, setPayInv] = useState(null);
  const [printInv, setPrintInv] = useState(null);

  // Auto-detect overdue
  const today = new Date();
  const enriched = invoices.map(inv => {
    let status = inv.status;
    if (status === 'Unpaid' && inv.dueDate && isBefore(parseISO(inv.dueDate), today)) status = 'Overdue';
    return { ...inv, status };
  });

  const filtered = enriched.filter(inv => {
    const cust = customers.find(c => c.id === inv.customerId);
    const matchSearch = cust?.name.toLowerCase().includes(search.toLowerCase()) ||
      inv.id.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || inv.status === filter;
    return matchSearch && matchFilter;
  }).sort((a, b) => b.issueDate.localeCompare(a.issueDate));

  const summary = useMemo(() => ({
    totalRevenue: enriched.filter(i => i.status === 'Paid').reduce((a, b) => a + b.total, 0),
    outstanding: enriched.filter(i => i.status !== 'Paid').reduce((a, b) => a + b.total, 0),
    overdue: enriched.filter(i => i.status === 'Overdue').length,
    thisMonth: enriched.filter(i => i.status === 'Paid' && i.paidDate?.startsWith(format(today, 'yyyy-MM'))).reduce((a, b) => a + b.total, 0),
  }), [enriched]);

  const printInvoice = enriched.find(i => i.id === printInv?.id) || printInv;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Billing & Invoices</h1>
          <p className="page-header-sub">{enriched.length} invoices · {enriched.filter(i=>i.status==='Unpaid').length} unpaid</p>
        </div>
        <button className="btn btn-primary" onClick={() => setGenOpen(true)}><Plus size={16} />Generate Invoice</button>
      </div>

      {/* Summary KPIs */}
      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        <div className="kpi-card" style={{ '--card-color': 'var(--success)', '--icon-bg': 'var(--success-bg)' }}>
          <div className="kpi-value" style={{ fontSize: 22 }}>₹{summary.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
          <div className="kpi-label">Total Revenue Collected</div>
        </div>
        <div className="kpi-card" style={{ '--card-color': 'var(--primary)', '--icon-bg': 'var(--primary-glow)' }}>
          <div className="kpi-value" style={{ fontSize: 22 }}>₹{summary.thisMonth.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
          <div className="kpi-label">This Month Collection</div>
        </div>
        <div className="kpi-card" style={{ '--card-color': 'var(--warning)', '--icon-bg': 'var(--warning-bg)' }}>
          <div className="kpi-value" style={{ fontSize: 22 }}>₹{summary.outstanding.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
          <div className="kpi-label">Outstanding Amount</div>
        </div>
        <div className="kpi-card" style={{ '--card-color': 'var(--danger)', '--icon-bg': 'var(--danger-bg)' }}>
          <div className="kpi-value" style={{ fontSize: 22 }}>{summary.overdue}</div>
          <div className="kpi-label">Overdue Invoices</div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <Search size={15} className="search-icon" />
          <input className="form-input search-input" placeholder="Search by customer name or invoice ID..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="chips">
          {STATUS_OPTS.map(s => <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s}</button>)}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Invoice ID</th><th>Customer</th><th>Plan</th><th>Amount</th><th>Total (GST)</th><th>Status</th><th>Due Date</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No invoices found</td></tr>
            ) : filtered.map(inv => {
              const cust = customers.find(c => c.id === inv.customerId);
              const plan = plans.find(p => p.id === inv.planId);
              const isOverdue = inv.status === 'Overdue';
              return (
                <tr key={inv.id} style={isOverdue ? { background: 'rgba(239,68,68,0.04)' } : {}}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>{inv.id}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="avatar avatar-sm">{cust?.name?.[0] || 'U'}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{cust?.name || 'Unknown'}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{cust?.mobile}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{plan?.name || '—'}</td>
                  <td>₹{inv.amount}</td>
                  <td style={{ fontWeight: 700 }}>₹{inv.total?.toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${STATUS_MAP[inv.status] || 'gray'}`}>
                      {isOverdue && <AlertCircle size={11} />} {inv.status}
                    </span>
                  </td>
                  <td style={{ fontSize: 13, color: isOverdue ? 'var(--danger-light)' : 'var(--text-muted)' }}>
                    {isOverdue && <AlertCircle size={11} style={{ display: 'inline', marginRight: 4 }} />}
                    {inv.dueDate}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <button className="btn btn-secondary btn-icon btn-sm" title="Preview" onClick={() => setPrintInv(inv)}><Printer size={13} /></button>
                      {inv.status !== 'Paid' && (
                        <button className="btn btn-success btn-sm" onClick={() => setPayInv(inv)}><CheckCircle size={13} /> Pay</button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <GenerateModal open={genOpen} onClose={() => setGenOpen(false)} />
      <PayModal invoice={payInv} onClose={() => setPayInv(null)} />
      {printInv && (
        <PrintInvoice
          invoice={printInvoice}
          customer={customers.find(c => c.id === printInv.customerId)}
          plan={plans.find(p => p.id === printInv.planId)}
          settings={settings}
          onClose={() => setPrintInv(null)}
        />
      )}
    </div>
  );
}
