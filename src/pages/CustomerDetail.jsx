import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Wifi, Calendar, Cpu, Edit2, FileText, MessageSquarePlus, ToggleLeft, ToggleRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, plans, invoices, complaints, updateCustomer, settings } = useApp();
  const [tab, setTab] = useState('overview');

  const customer = customers.find(c => c.id === id);
  if (!customer) return (
    <div className="empty-state">
      <div className="empty-state-icon">👤</div>
      <h3>Customer not found</h3>
      <p>This customer may have been deleted.</p>
      <Link to="/customers" className="btn btn-primary" style={{ marginTop: 16 }}>← Back to Customers</Link>
    </div>
  );

  const plan = plans.find(p => p.id === customer.planId);
  const custInvoices = invoices.filter(i => i.customerId === id).sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  const custComplaints = complaints.filter(c => c.customerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const statusMap = { Active: 'success', Suspended: 'warning', Disconnected: 'danger' };
  const invStatusMap = { Paid: 'success', Unpaid: 'info', Overdue: 'danger' };
  const cmpStatusMap = { Open: 'danger', 'In Progress': 'warning', Resolved: 'success', Closed: 'gray' };

  const toggleStatus = () => {
    const next = customer.status === 'Active' ? 'Suspended' : customer.status === 'Suspended' ? 'Active' : 'Active';
    updateCustomer(id, { status: next });
    toast(`Customer ${next}`, 'success');
  };

  const totalPaid = custInvoices.filter(i => i.status === 'Paid').reduce((a, b) => a + b.total, 0);
  const totalOutstanding = custInvoices.filter(i => i.status !== 'Paid').reduce((a, b) => a + b.total, 0);

  return (
    <div>
      {/* Back + Header */}
      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
          <ArrowLeft size={14} /> Back
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
          <div className="avatar avatar-lg">{customer.name[0]}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
              <h1 style={{ fontSize: 24, fontWeight: 800 }}>{customer.name}</h1>
              <span className={`badge badge-${statusMap[customer.status]}`}>
                <span className={`status-dot ${customer.status === 'Active' ? 'active' : customer.status === 'Suspended' ? 'warning' : 'gray'}`} />
                {customer.status}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}><Phone size={13} />{customer.mobile}</span>
              {customer.email && <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}><Mail size={13} />{customer.email}</span>}
              <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}><MapPin size={13} />{customer.district}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={toggleStatus}>
              {customer.status === 'Active' ? <ToggleRight size={16} color="var(--success)" /> : <ToggleLeft size={16} />}
              {customer.status === 'Active' ? 'Suspend' : 'Activate'}
            </button>
            <Link to="/billing" className="btn btn-secondary"><FileText size={15} />Generate Bill</Link>
            <Link to="/complaints" className="btn btn-primary"><MessageSquarePlus size={15} />New Complaint</Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['overview', 'invoices', 'complaints'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid-2" style={{ gap: 20 }}>
          {/* Connection Info */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wifi size={16} color="var(--primary)" /> Connection Details
            </h3>
            <div className="info-panel">
              {[
                ['Plan', plan ? `${plan.name} (${plan.speed} Mbps)` : '—'],
                ['Plan Price', plan ? `₹${plan.price}/month` : '—'],
                ['ONT Serial', customer.ontSerial || '—'],
                ['Install Date', customer.installDate],
                ['Status', customer.status],
              ].map(([k, v]) => (
                <div key={k} className="info-row"><span className="info-key">{k}</span><span className="info-val">{v}</span></div>
              ))}
            </div>
          </div>

          {/* Personal Info */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Personal Details</h3>
            <div className="info-panel">
              {[
                ['Name', customer.name],
                ['Mobile', customer.mobile],
                ['Email', customer.email || '—'],
                ['Address', customer.address || '—'],
                ['District', customer.district],
                ['Pincode', customer.pincode || '—'],
                ['Aadhaar', customer.aadhaar || '—'],
              ].map(([k, v]) => (
                <div key={k} className="info-row"><span className="info-key">{k}</span><span className="info-val" style={{ maxWidth: 200, textAlign: 'right', wordBreak: 'break-word' }}>{v}</span></div>
              ))}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Financial Summary</h3>
            <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
              <div className="kpi-card" style={{ '--card-color': 'var(--success)', '--icon-bg': 'var(--success-bg)', padding: '16px' }}>
                <div className="kpi-value" style={{ fontSize: 22 }}>₹{totalPaid.toFixed(0)}</div>
                <div className="kpi-label">Total Paid</div>
              </div>
              <div className="kpi-card" style={{ '--card-color': 'var(--danger)', '--icon-bg': 'var(--danger-bg)', padding: '16px' }}>
                <div className="kpi-value" style={{ fontSize: 22 }}>₹{totalOutstanding.toFixed(0)}</div>
                <div className="kpi-label">Outstanding</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'invoices' && (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Invoice ID</th><th>Month</th><th>Amount</th><th>GST</th><th>Total</th><th>Status</th><th>Paid On</th></tr></thead>
            <tbody>
              {custInvoices.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No invoices found</td></tr>
              ) : custInvoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 13 }}>{inv.id}</td>
                  <td>{inv.month}</td>
                  <td>₹{inv.amount}</td>
                  <td>₹{inv.gst?.toFixed(2)}</td>
                  <td style={{ fontWeight: 700 }}>₹{inv.total?.toFixed(2)}</td>
                  <td><span className={`badge badge-${invStatusMap[inv.status] || 'gray'}`}>{inv.status}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{inv.paidDate || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Ticket ID</th><th>Category</th><th>Priority</th><th>Status</th><th>Raised On</th><th>Resolved</th></tr></thead>
            <tbody>
              {custComplaints.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No complaints found</td></tr>
              ) : custComplaints.map(c => (
                <tr key={c.id}>
                  <td><Link to={`/complaints/${c.id}`} style={{ color: 'var(--primary-light)', fontSize: 13, fontFamily: 'monospace' }}>{c.id}</Link></td>
                  <td>{c.category}</td>
                  <td><span className={`badge badge-${c.priority === 'High' ? 'danger' : c.priority === 'Medium' ? 'warning' : 'info'}`}>{c.priority}</span></td>
                  <td><span className={`badge badge-${cmpStatusMap[c.status] || 'gray'}`}>{c.status}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.createdAt}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.resolvedAt || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
