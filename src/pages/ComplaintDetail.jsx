import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, User, Clock, AlertTriangle, CheckCircle, MessageSquare, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toast } from '../components/Toast';

const STATUS_OPTS = ['Open', 'In Progress', 'Resolved', 'Closed'];
const STATUS_MAP = { Open: 'danger', 'In Progress': 'warning', Resolved: 'success', Closed: 'gray' };
const PRIORITY_MAP = { High: 'danger', Medium: 'warning', Low: 'info' };

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { complaints, customers, staff, updateComplaint, addComplaintNote } = useApp();
  const [note, setNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [assignTo, setAssignTo] = useState('');

  const complaint = complaints.find(c => c.id === id);
  if (!complaint) return (
    <div className="empty-state">
      <div className="empty-state-icon">🎫</div>
      <h3>Complaint not found</h3>
      <Link to="/complaints" className="btn btn-primary" style={{ marginTop: 16 }}>← Back</Link>
    </div>
  );

  const customer = customers.find(c => c.id === complaint.customerId);
  const techStaff = staff.filter(s => s.role === 'Technician' || s.role === 'Support');
  const assigned = staff.find(s => s.id === complaint.assignedTo);
  const elapsed = Math.floor((new Date() - new Date(complaint.createdAt)) / 3600000);
  const slaBreach = complaint.status !== 'Resolved' && complaint.status !== 'Closed' && elapsed > (complaint.slaHours || 8);

  const handleUpdateStatus = () => {
    if (!newStatus) return;
    const updates = { status: newStatus };
    if (newStatus === 'Resolved') updates.resolvedAt = new Date().toISOString().split('T')[0];
    updateComplaint(id, updates);
    toast(`Status updated to ${newStatus}`, 'success');
    setNewStatus('');
  };

  const handleAssign = () => {
    if (!assignTo) return;
    updateComplaint(id, { assignedTo: assignTo });
    const techName = staff.find(s => s.id === assignTo)?.name;
    toast(`Assigned to ${techName}`, 'success');
    setAssignTo('');
  };

  const handleAddNote = () => {
    if (!note.trim()) return;
    addComplaintNote(id, {
      text: note,
      by: 'Admin',
      at: new Date().toISOString().split('T')[0],
    });
    setNote('');
    toast('Note added', 'success');
  };

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
        <ArrowLeft size={14} /> Back
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24 }}>
        {/* Left: Main */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Ticket Header */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-muted)', marginBottom: 6 }}>{complaint.id}</div>
                <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{complaint.category}</h2>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className={`badge badge-${STATUS_MAP[complaint.status]}`}>{complaint.status}</span>
                  <span className={`badge badge-${PRIORITY_MAP[complaint.priority]}`}>{complaint.priority} Priority</span>
                  {slaBreach && <span className="badge badge-danger"><AlertTriangle size={10} />SLA Breached</span>}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Raised: {complaint.createdAt}</div>
                {complaint.resolvedAt && <div style={{ fontSize: 12, color: 'var(--success-light)' }}>Resolved: {complaint.resolvedAt}</div>}
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  SLA: {complaint.slaHours || 8}h target · {elapsed}h elapsed
                </div>
              </div>
            </div>
            <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '14px 16px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {complaint.description}
            </div>
          </div>

          {/* Timeline / Notes */}
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={16} color="var(--primary)" /> Activity Timeline
            </h3>
            <div className="timeline">
              <div className="timeline-item">
                <div className="timeline-dot">🎫</div>
                <div className="timeline-content">
                  <p><strong>Complaint Raised</strong> by customer</p>
                  <small>{complaint.createdAt}</small>
                </div>
              </div>
              {(complaint.notes || []).map((n, i) => (
                <div className="timeline-item" key={i}>
                  <div className="timeline-dot">💬</div>
                  <div className="timeline-content">
                    <p>{n.text}</p>
                    <small>By {n.by} · {n.at}</small>
                  </div>
                </div>
              ))}
              {complaint.resolvedAt && (
                <div className="timeline-item">
                  <div className="timeline-dot" style={{ background: 'var(--success-bg)', borderColor: 'var(--success)' }}>✓</div>
                  <div className="timeline-content">
                    <p style={{ color: 'var(--success-light)' }}><strong>Complaint Resolved</strong></p>
                    <small>{complaint.resolvedAt}</small>
                  </div>
                </div>
              )}
            </div>

            {/* Add Note */}
            <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
              <textarea
                className="form-textarea"
                style={{ flex: 1, minHeight: 60, resize: 'none' }}
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Add a note or update..."
              />
              <button className="btn btn-primary" onClick={handleAddNote} style={{ alignSelf: 'flex-end' }}>
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Info Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Customer Card */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Customer</h3>
            {customer ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div className="avatar">{customer.name[0]}</div>
                  <div>
                    <Link to={`/customers/${customer.id}`} style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{customer.name}</Link>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{customer.mobile}</div>
                  </div>
                </div>
                <div className="info-panel">
                  {[
                    ['Status', customer.status],
                    ['District', customer.district],
                    ['Address', customer.address || '—'],
                  ].map(([k,v]) => (
                    <div key={k} className="info-row"><span className="info-key">{k}</span><span className="info-val">{v}</span></div>
                  ))}
                </div>
              </div>
            ) : <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Customer not found</p>}
          </div>

          {/* Update Status */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Update Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="">-- Change Status --</option>
                {STATUS_OPTS.filter(s => s !== complaint.status).map(s => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn-primary" onClick={handleUpdateStatus} disabled={!newStatus}>Update Status</button>
            </div>
          </div>

          {/* Assign Technician */}
          <div className="card">
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Assign To</h3>
            {assigned && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 8, marginBottom: 10 }}>
                <div className="avatar avatar-sm">{assigned.name[0]}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{assigned.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{assigned.role}</div>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <select className="form-select" value={assignTo} onChange={e => setAssignTo(e.target.value)}>
                <option value="">-- Select Technician --</option>
                {techStaff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
              </select>
              <button className="btn btn-secondary" onClick={handleAssign} disabled={!assignTo}>Reassign</button>
            </div>
          </div>

          {/* SLA Info */}
          <div className="card" style={{ background: slaBreach ? 'rgba(239,68,68,0.06)' : 'var(--surface)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>SLA Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>Target</span>
                <span style={{ fontWeight: 700 }}>{complaint.slaHours || 8}h</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>Elapsed</span>
                <span style={{ fontWeight: 700, color: slaBreach ? 'var(--danger-light)' : 'var(--text-primary)' }}>{elapsed}h</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{
                  width: `${Math.min((elapsed / (complaint.slaHours || 8)) * 100, 100)}%`,
                  background: slaBreach ? 'linear-gradient(90deg, var(--danger), var(--warning))' : undefined
                }} />
              </div>
              {slaBreach ? (
                <div style={{ fontSize: 12, color: 'var(--danger-light)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AlertTriangle size={12} /> SLA breached by {elapsed - (complaint.slaHours || 8)}h
                </div>
              ) : complaint.status === 'Resolved' ? (
                <div style={{ fontSize: 12, color: 'var(--success-light)' }}>✓ Resolved within SLA</div>
              ) : (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{Math.max(0, (complaint.slaHours || 8) - elapsed)}h remaining</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
