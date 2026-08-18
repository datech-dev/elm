import React, { useMemo, useState } from 'react';
import { Download, TrendingUp, Users, IndianRupee, MessageSquare } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';
import { REVENUE_HISTORY } from '../data/seed';

const CustomTooltip = ({ active, payload, label, prefix = '' }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', boxShadow: 'var(--shadow)' }}>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ fontSize: 14, fontWeight: 700, color: p.color }}>
            {p.name}: {prefix}{typeof p.value === 'number' ? p.value.toLocaleString('en-IN') : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Reports() {
  const { customers, plans, invoices, complaints, staff } = useApp();
  const [tab, setTab] = useState('revenue');

  const revenueData = useMemo(() => REVENUE_HISTORY, []);

  const planDist = useMemo(() => plans.filter(p => p.active).map(p => ({
    name: p.name,
    subscribers: customers.filter(c => c.planId === p.id && c.status === 'Active').length,
    revenue: customers.filter(c => c.planId === p.id && c.status === 'Active').length * p.price,
    color: p.color,
  })).filter(p => p.subscribers > 0), [plans, customers]);

  const statusDist = [
    { name: 'Active', value: customers.filter(c=>c.status==='Active').length, color: 'var(--success)' },
    { name: 'Suspended', value: customers.filter(c=>c.status==='Suspended').length, color: 'var(--warning)' },
    { name: 'Disconnected', value: customers.filter(c=>c.status==='Disconnected').length, color: 'var(--danger)' },
  ].filter(s => s.value > 0);

  const complaintCats = useMemo(() => {
    const cats = {};
    complaints.forEach(c => { cats[c.category] = (cats[c.category] || 0) + 1; });
    return Object.entries(cats).map(([name, count]) => ({ name, count })).sort((a,b) => b.count - a.count);
  }, [complaints]);

  const collectionData = useMemo(() => REVENUE_HISTORY.map(m => ({
    month: m.month,
    collected: Math.round(m.revenue * 0.85),
    outstanding: Math.round(m.revenue * 0.15),
  })), []);

  const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((a, b) => a + b.total, 0);
  const collectionRate = invoices.length ? Math.round((invoices.filter(i=>i.status==='Paid').length / invoices.length) * 100) : 0;

  const exportCSV = () => {
    const rows = [
      ['Report', 'ELM Comms Business Report'],
      ['Generated', new Date().toLocaleDateString()],
      [],
      ['Month', 'Revenue (₹)', 'Customers'],
      ...revenueData.map(r => [r.month, r.revenue, r.customers]),
      [],
      ['Plan', 'Subscribers', 'Revenue (₹)'],
      ...planDist.map(p => [p.name, p.subscribers, p.revenue]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `elm-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p className="page-header-sub">Business intelligence overview</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-secondary" onClick={exportCSV}><Download size={15} />Export CSV</button>
          <button className="btn btn-secondary" onClick={() => window.print()}><Download size={15} />Print Report</button>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="kpi-grid" style={{ marginBottom: 24 }}>
        <div className="kpi-card" style={{ '--card-color':'var(--success)','--icon-bg':'var(--success-bg)' }}>
          <div className="kpi-icon"><IndianRupee size={20}/></div>
          <div className="kpi-value">₹{totalRevenue.toLocaleString('en-IN',{maximumFractionDigits:0})}</div>
          <div className="kpi-label">Total Revenue Collected</div>
        </div>
        <div className="kpi-card" style={{ '--card-color':'var(--primary)','--icon-bg':'var(--primary-glow)' }}>
          <div className="kpi-icon"><Users size={20}/></div>
          <div className="kpi-value">{customers.filter(c=>c.status==='Active').length}</div>
          <div className="kpi-label">Active Subscribers</div>
        </div>
        <div className="kpi-card" style={{ '--card-color':'var(--accent)','--icon-bg':'rgba(34,211,238,0.1)' }}>
          <div className="kpi-icon"><TrendingUp size={20}/></div>
          <div className="kpi-value">{collectionRate}%</div>
          <div className="kpi-label">Collection Rate</div>
        </div>
        <div className="kpi-card" style={{ '--card-color':'var(--warning)','--icon-bg':'var(--warning-bg)' }}>
          <div className="kpi-icon"><MessageSquare size={20}/></div>
          <div className="kpi-value">{complaints.filter(c=>c.status==='Resolved').length}</div>
          <div className="kpi-label">Complaints Resolved</div>
        </div>
      </div>

      <div className="tabs">
        {[
          {k:'revenue',l:'Revenue'},
          {k:'customers',l:'Customers'},
          {k:'collection',l:'Collection'},
          {k:'complaints',l:'Complaints'},
        ].map(t => (
          <button key={t.k} className={`tab-btn ${tab===t.k?'active':''}`} onClick={()=>setTab(t.k)}>{t.l}</button>
        ))}
      </div>

      {tab === 'revenue' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="chart-card">
            <h3 className="chart-title">Monthly Revenue vs Target (₹)</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip prefix="₹"/>} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
                <Legend wrapperStyle={{ fontSize: 13, color: 'var(--text-secondary)' }} />
                <Bar dataKey="revenue" name="Revenue" fill="var(--primary)" radius={[6,6,0,0]} />
                <Bar dataKey="target" name="Target" fill="rgba(99,102,241,0.25)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3 className="chart-title">Plan Revenue Breakdown</h3>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Plan</th><th>Subscribers</th><th>Monthly Revenue</th><th>% of Revenue</th></tr></thead>
                <tbody>
                  {planDist.sort((a,b)=>b.revenue-a.revenue).map(p => (
                    <tr key={p.name}>
                      <td><span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />{p.name}</span></td>
                      <td style={{ fontWeight: 700 }}>{p.subscribers}</td>
                      <td style={{ fontWeight: 700, color: 'var(--success-light)' }}>₹{p.revenue.toLocaleString('en-IN')}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar" style={{ flex: 1 }}>
                            <div className="progress-fill" style={{ width: `${Math.round(p.revenue/planDist.reduce((a,b)=>a+b.revenue,0)*100)}%`, background: p.color }} />
                          </div>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{Math.round(p.revenue/planDist.reduce((a,b)=>a+b.revenue,0)*100)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'customers' && (
        <div className="charts-grid">
          <div className="chart-card">
            <h3 className="chart-title">Subscriber Growth</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip/>} />
                <Line type="monotone" dataKey="customers" name="Customers" stroke="var(--accent)" strokeWidth={3} dot={{ fill: 'var(--accent)', strokeWidth: 2, r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3 className="chart-title">Customer Status Distribution</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={statusDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {statusDist.map((e,i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {statusDist.map(s => (
                  <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: s.color }} />
                    <span style={{ flex: 1, fontSize: 13, color: 'var(--text-secondary)' }}>{s.name}</span>
                    <span style={{ fontSize: 16, fontWeight: 800 }}>{s.value}</span>
                  </div>
                ))}
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Total: {customers.length}</div>
              </div>
            </div>
          </div>
          <div className="chart-card">
            <h3 className="chart-title">Plan Distribution by Subscribers</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={planDist} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip content={<CustomTooltip/>} />
                {planDist.map((p, i) => (
                  <Bar key={i} dataKey="subscribers" name="Subscribers" fill={p.color} radius={[0,6,6,0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'collection' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="chart-card">
            <h3 className="chart-title">Monthly Collection vs Outstanding (₹)</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={collectionData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip prefix="₹"/>} cursor={{ fill: 'rgba(99,102,241,0.07)' }} />
                <Legend wrapperStyle={{ fontSize: 13, color: 'var(--text-secondary)' }} />
                <Bar dataKey="collected" name="Collected" fill="var(--success)" radius={[6,6,0,0]} />
                <Bar dataKey="outstanding" name="Outstanding" fill="rgba(245,158,11,0.5)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3 className="chart-title">Invoice Status Summary</h3>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {[
                { label: 'Total Invoices', val: invoices.length, color: 'var(--text-primary)' },
                { label: 'Paid', val: invoices.filter(i=>i.status==='Paid').length, color: 'var(--success-light)' },
                { label: 'Unpaid', val: invoices.filter(i=>i.status==='Unpaid').length, color: '#93c5fd' },
                { label: 'Overdue', val: invoices.filter(i=>i.status==='Overdue').length, color: 'var(--danger-light)' },
              ].map(s => (
                <div key={s.label} style={{ flex: '1 1 160px', background: 'var(--surface-2)', borderRadius: 12, padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: 32, fontWeight: 900, color: s.color }}>{s.val}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="charts-grid">
          <div className="chart-card">
            <h3 className="chart-title">Complaints by Category</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={complaintCats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip content={<CustomTooltip/>} />
                <Bar dataKey="count" name="Count" fill="var(--primary)" radius={[0,6,6,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-card">
            <h3 className="chart-title">Complaint Status Overview</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
              {[
                { label: 'Open', val: complaints.filter(c=>c.status==='Open').length, color: 'var(--danger)', total: complaints.length },
                { label: 'In Progress', val: complaints.filter(c=>c.status==='In Progress').length, color: 'var(--warning)', total: complaints.length },
                { label: 'Resolved', val: complaints.filter(c=>c.status==='Resolved').length, color: 'var(--success)', total: complaints.length },
                { label: 'Closed', val: complaints.filter(c=>c.status==='Closed').length, color: 'var(--text-muted)', total: complaints.length },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.val}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${s.total ? Math.round((s.val/s.total)*100) : 0}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="chart-card">
            <h3 className="chart-title">Priority Breakdown</h3>
            <div style={{ display: 'flex', gap: 16 }}>
              {['High','Medium','Low'].map(p => (
                <div key={p} style={{ flex: 1, background: 'var(--surface-2)', borderRadius: 10, padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: p==='High'?'var(--danger-light)':p==='Medium'?'var(--warning-light)':'#93c5fd' }}>
                    {complaints.filter(c=>c.priority===p).length}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{p}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
