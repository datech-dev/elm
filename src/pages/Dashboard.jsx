import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, TrendingUp, IndianRupee, AlertTriangle,
  UserPlus, FileText, MessageSquarePlus, ArrowUpRight,
  Wifi, CheckCircle, Clock
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';
import { REVENUE_HISTORY } from '../data/seed';
import { format } from 'date-fns';

const CustomTooltip = ({ active, payload, label, prefix = '' }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', boxShadow: 'var(--shadow)' }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ fontSize: 14, fontWeight: 700, color: p.color }}>
            {prefix}{typeof p.value === 'number' ? p.value.toLocaleString('en-IN') : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { customers, plans, invoices, complaints, settings } = useApp();

  const stats = useMemo(() => {
    const activeCustomers = customers.filter(c => c.status === 'Active').length;
    const monthRevenue = invoices
      .filter(i => i.status === 'Paid' && i.paidDate && i.paidDate >= format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd'))
      .reduce((a, b) => a + b.total, 0);
    const outstanding = invoices.filter(i => i.status !== 'Paid').reduce((a, b) => a + b.total, 0);
    const openComplaints = complaints.filter(c => c.status === 'Open' || c.status === 'In Progress').length;
    return { activeCustomers, monthRevenue, outstanding, openComplaints };
  }, [customers, invoices, complaints]);

  const planDist = useMemo(() => {
    return plans.filter(p => p.active).map(p => ({
      name: p.name,
      value: customers.filter(c => c.planId === p.id && c.status === 'Active').length,
      color: p.color,
    })).filter(p => p.value > 0);
  }, [plans, customers]);

  const recentInvoices = useMemo(() =>
    [...invoices].sort((a, b) => b.issueDate.localeCompare(a.issueDate)).slice(0, 5),
    [invoices]
  );

  const openTickets = useMemo(() =>
    complaints.filter(c => c.status === 'Open' || c.status === 'In Progress').slice(0, 5),
    [complaints]
  );

  const statusBadge = (status) => {
    const map = { Active: 'success', Suspended: 'warning', Disconnected: 'danger' };
    return <span className={`badge badge-${map[status] || 'gray'}`}>{status}</span>;
  };

  const invoiceBadge = (status) => {
    const map = { Paid: 'success', Unpaid: 'info', Overdue: 'danger', Partial: 'warning' };
    return <span className={`badge badge-${map[status] || 'gray'}`}>{status}</span>;
  };

  const priorityBadge = (p) => {
    const map = { High: 'danger', Medium: 'warning', Low: 'info' };
    return <span className={`badge badge-${map[p] || 'gray'}`}>{p}</span>;
  };

  return (
    <div>
      {/* KPI Grid */}
      <div className="kpi-grid">
        <div className="kpi-card" style={{ '--card-color': '#6366f1', '--icon-bg': 'rgba(99,102,241,0.15)' }}>
          <div className="kpi-card-top">
            <div className="kpi-icon"><Users size={20} /></div>
            <span className="kpi-change up">+3 this month</span>
          </div>
          <div className="kpi-value">{customers.filter(c=>c.status==='Active').length}</div>
          <div className="kpi-label">Active Subscribers</div>
        </div>
        <div className="kpi-card" style={{ '--card-color': '#10b981', '--icon-bg': 'rgba(16,185,129,0.15)' }}>
          <div className="kpi-card-top">
            <div className="kpi-icon"><IndianRupee size={20} /></div>
            <span className="kpi-change up">↑ 8.2%</span>
          </div>
          <div className="kpi-value">₹{stats.monthRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
          <div className="kpi-label">This Month Revenue</div>
        </div>
        <div className="kpi-card" style={{ '--card-color': '#f59e0b', '--icon-bg': 'rgba(245,158,11,0.15)' }}>
          <div className="kpi-card-top">
            <div className="kpi-icon"><TrendingUp size={20} /></div>
            <span className="kpi-change down">₹{stats.outstanding.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
          <div className="kpi-value">{invoices.filter(i=>i.status!=='Paid').length}</div>
          <div className="kpi-label">Pending Invoices</div>
        </div>
        <div className="kpi-card" style={{ '--card-color': '#ef4444', '--icon-bg': 'rgba(239,68,68,0.15)' }}>
          <div className="kpi-card-top">
            <div className="kpi-icon"><AlertTriangle size={20} /></div>
            <span className="kpi-change down">{complaints.filter(c=>c.priority==='High' && c.status==='Open').length} High</span>
          </div>
          <div className="kpi-value">{stats.openComplaints}</div>
          <div className="kpi-label">Open Complaints</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        {/* Revenue Chart */}
        <div className="chart-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 className="chart-title" style={{ margin: 0 }}>Monthly Revenue</h3>
            <span className="badge badge-success">₹</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={REVENUE_HISTORY} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip prefix="₹" />} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
              <Bar dataKey="revenue" name="Revenue" fill="var(--primary)" radius={[6,6,0,0]} />
              <Bar dataKey="target" name="Target" fill="rgba(99,102,241,0.2)" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Plan Distribution */}
        <div className="chart-card">
          <h3 className="chart-title">Plan Distribution</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={planDist} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {planDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {planDist.map((p, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>{p.name}</span>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{p.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2" style={{ gap: 20 }}>
        {/* Recent Invoices */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Recent Invoices</h3>
            <Link to="/billing" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recentInvoices.map(inv => {
              const cust = customers.find(c => c.id === inv.customerId);
              return (
                <div key={inv.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <div className="avatar avatar-sm">{cust?.name?.[0] || 'U'}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, fontWeight: 600 }}>{cust?.name || 'Unknown'}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{inv.id}</p>
                  </div>
                  {invoiceBadge(inv.status)}
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>₹{inv.total.toFixed(0)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Open Complaints */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Open Complaints</h3>
            <Link to="/complaints" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          {openTickets.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <CheckCircle size={32} color="var(--success)" style={{ margin: '0 auto 8px' }} />
              <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>No open complaints 🎉</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {openTickets.map(t => {
                const cust = customers.find(c => c.id === t.customerId);
                return (
                  <Link to={`/complaints/${t.id}`} key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.priority === 'High' ? 'var(--danger)' : t.priority === 'Medium' ? 'var(--warning)' : 'var(--info)', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 600 }}>{cust?.name || 'Unknown'}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.category}</p>
                    </div>
                    {priorityBadge(t.priority)}
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      <Clock size={10} style={{ display: 'inline', marginRight: 3 }} />
                      {t.createdAt}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/customers" className="btn btn-primary"><UserPlus size={16} /> Add Customer</Link>
          <Link to="/billing" className="btn btn-secondary"><FileText size={16} /> Generate Invoice</Link>
          <Link to="/complaints" className="btn btn-secondary"><MessageSquarePlus size={16} /> New Complaint</Link>
          <Link to="/plans" className="btn btn-secondary"><Wifi size={16} /> Manage Plans</Link>
          <Link to="/reports" className="btn btn-secondary"><TrendingUp size={16} /> View Reports</Link>
        </div>
      </div>
    </div>
  );
}
