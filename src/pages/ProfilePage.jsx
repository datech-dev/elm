import React, { useState } from 'react';
import { User, Mail, Phone, Lock, Eye, EyeOff, Save, Shield, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from '../components/Toast';

const ROLE_COLORS = {
  Admin: 'purple',
  Technician: 'cyan',
  'Billing Agent': 'warning',
  Support: 'success',
};

export default function ProfilePage() {
  const { currentUser, updateUser, changePassword } = useAuth();
  const [tab, setTab] = useState('info');

  const [info, setInfo] = useState({
    name: currentUser.name || '',
    email: currentUser.email || '',
    phone: currentUser.phone || '',
  });
  const [infoSaving, setInfoSaving] = useState(false);

  const [pwdForm, setPwdForm] = useState({ current: '', newPwd: '', confirm: '' });
  const [showPwd, setShowPwd] = useState({ current: false, newPwd: false, confirm: false });
  const [pwdError, setPwdError] = useState('');
  const [pwdSaved, setPwdSaved] = useState(false);

  const setInfoField = (k, v) => setInfo(f => ({ ...f, [k]: v }));
  const setPwdField = (k, v) => setPwdForm(f => ({ ...f, [k]: v }));
  const toggleShow = (k) => setShowPwd(f => ({ ...f, [k]: !f[k] }));

  const handleSaveInfo = async () => {
    if (!info.name.trim()) { toast('Name cannot be empty', 'error'); return; }
    setInfoSaving(true);
    await new Promise(r => setTimeout(r, 300));
    updateUser(currentUser.id, info);
    setInfoSaving(false);
    toast('Profile updated successfully!', 'success');
  };

  const handleChangePwd = () => {
    setPwdError('');
    if (!pwdForm.current || !pwdForm.newPwd || !pwdForm.confirm) {
      setPwdError('All fields are required.');
      return;
    }
    if (pwdForm.newPwd !== pwdForm.confirm) {
      setPwdError('New passwords do not match.');
      return;
    }
    if (pwdForm.newPwd.length < 6) {
      setPwdError('New password must be at least 6 characters.');
      return;
    }
    const result = changePassword(currentUser.id, pwdForm.current, pwdForm.newPwd);
    if (!result.ok) { setPwdError(result.error); return; }
    setPwdForm({ current: '', newPwd: '', confirm: '' });
    setPwdSaved(true);
    toast('Password changed successfully!', 'success');
    setTimeout(() => setPwdSaved(false), 3000);
  };

  const initials = currentUser.name?.split(' ').map(w => w[0]).slice(0, 2).join('') || '?';
  const hue = (currentUser.name?.charCodeAt(0) || 0) * 7 % 360;

  return (
    <div style={{ maxWidth: 680 }}>
      {/* Profile Hero */}
      <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, var(--surface), var(--surface-2))' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div className="avatar avatar-lg" style={{
            width: 72, height: 72, fontSize: 26,
            background: `linear-gradient(135deg, hsl(${hue},70%,50%), hsl(${(hue+60)%360},60%,40%))`,
            borderRadius: 18, boxShadow: `0 0 30px hsl(${hue},70%,50%,0.4)`,
          }}>
            {initials}
          </div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{currentUser.name}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className={`badge badge-${ROLE_COLORS[currentUser.role] || 'gray'}`}>{currentUser.role}</span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>@{currentUser.username}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { k: 'info', l: 'Personal Information', icon: <User size={14} /> },
          { k: 'security', l: 'Security', icon: <Shield size={14} /> },
        ].map(t => (
          <button key={t.k} className={`tab-btn ${tab === t.k ? 'active' : ''}`} onClick={() => setTab(t.k)}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{t.icon}{t.l}</span>
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 22, display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={16} style={{ color: 'var(--primary-light)' }} />
            Personal Information
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="login-input-wrap">
                <User size={15} className="login-input-icon" />
                <input
                  className="form-input login-input"
                  value={info.name}
                  onChange={e => setInfoField('name', e.target.value)}
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="login-input-wrap">
                  <Mail size={15} className="login-input-icon" />
                  <input
                    className="form-input login-input"
                    type="email"
                    value={info.email}
                    onChange={e => setInfoField('email', e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="login-input-wrap">
                  <Phone size={15} className="login-input-icon" />
                  <input
                    className="form-input login-input"
                    value={info.phone}
                    onChange={e => setInfoField('phone', e.target.value)}
                    placeholder="10-digit mobile"
                    maxLength={10}
                  />
                </div>
              </div>
            </div>

            {/* Read-only fields */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-input" value={currentUser.username} readOnly style={{ opacity: 0.5, cursor: 'not-allowed' }} />
                <span className="form-hint">Username cannot be changed</span>
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <input className="form-input" value={currentUser.role} readOnly style={{ opacity: 0.5, cursor: 'not-allowed' }} />
                <span className="form-hint">Contact admin to change your role</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
              <button className="btn btn-primary" onClick={handleSaveInfo} disabled={infoSaving}>
                {infoSaving ? <><span className="spinner" style={{ width: 14, height: 14 }} />Saving…</> : <><Save size={14} />Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={16} style={{ color: 'var(--primary-light)' }} />
            Change Password
          </h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 22 }}>
            Use a strong password of at least 6 characters.
          </p>

          {pwdSaved && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'var(--success-bg)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 8, marginBottom: 20, color: 'var(--success-light)', fontSize: 14 }}>
              <CheckCircle size={16} /> Password changed successfully!
            </div>
          )}

          {pwdError && (
            <div className="login-error" style={{ marginBottom: 20 }}>
              <span>{pwdError}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {[
              { k: 'current', label: 'Current Password', placeholder: 'Enter current password' },
              { k: 'newPwd', label: 'New Password', placeholder: 'Min. 6 characters' },
              { k: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
            ].map(f => (
              <div key={f.k} className="form-group">
                <label className="form-label">{f.label}</label>
                <div className="login-input-wrap">
                  <Lock size={15} className="login-input-icon" />
                  <div className="login-input-toggle" onClick={() => toggleShow(f.k)}>
                    {showPwd[f.k] ? <EyeOff size={15} /> : <Eye size={15} />}
                  </div>
                  <input
                    className="form-input login-input login-input-pwd"
                    type={showPwd[f.k] ? 'text' : 'password'}
                    placeholder={f.placeholder}
                    value={pwdForm[f.k]}
                    onChange={e => setPwdField(f.k, e.target.value)}
                  />
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
              <button className="btn btn-primary" onClick={handleChangePwd}>
                <Lock size={14} />Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
