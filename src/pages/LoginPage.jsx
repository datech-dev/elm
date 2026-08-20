import React, { useState } from 'react';
import { Zap, Eye, EyeOff, AlertCircle, ChevronDown, ChevronUp, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { username: 'admin',   password: 'admin123',   role: 'Admin',        color: '#c4b5fd' },
  { username: 'lakshmi', password: 'billing123', role: 'Billing Agent', color: '#fbbf24' },
  { username: 'murugan', password: 'tech123',    role: 'Technician',   color: '#67e8f9' },
  { username: 'priya',   password: 'support123', role: 'Support',       color: '#34d399' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      triggerShake();
      return;
    }
    setLoading(true);
    setError('');
    // Slight artificial delay for better UX feedback
    await new Promise(r => setTimeout(r, 400));
    const result = login(username.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error);
      triggerShake();
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const fillDemo = (acc) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="login-page">
      {/* Animated background orbs */}
      <div className="login-orb login-orb-1" />
      <div className="login-orb login-orb-2" />
      <div className="login-orb login-orb-3" />

      <div className={`login-card ${shake ? 'shake' : ''}`}>
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">
            <Zap size={28} color="white" />
          </div>
          <div>
            <h1 className="login-brand">ELM Comms</h1>
            <p className="login-tagline">ISP Management Platform</p>
          </div>
        </div>

        <div className="login-divider" />

        <div className="login-form-header">
          <h2>Welcome back</h2>
          <p>Sign in to your account to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {/* Error alert */}
          {error && (
            <div className="login-error">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-username">Username</label>
            <div className="login-input-wrap">
              <User size={16} className="login-input-icon" />
              <input
                id="login-username"
                className="form-input login-input"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <div className="login-input-wrap">
              <div
                className="login-input-toggle"
                onClick={() => setShowPwd(v => !v)}
                title={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </div>
              <input
                id="login-password"
                className="form-input login-input login-input-pwd"
                type={showPwd ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary login-submit"
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner" style={{ width: 16, height: 16 }} />Signing in…</>
            ) : 'Sign In'}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="login-demo">
          <button
            className="login-demo-toggle"
            onClick={() => setShowDemo(v => !v)}
            type="button"
          >
            <span>Demo accounts</span>
            {showDemo ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showDemo && (
            <div className="login-demo-list">
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.username}
                  className="login-demo-item"
                  onClick={() => fillDemo(acc)}
                  type="button"
                >
                  <div className="login-demo-avatar" style={{ background: acc.color + '22', color: acc.color, border: `1px solid ${acc.color}44` }}>
                    {acc.username[0].toUpperCase()}
                  </div>
                  <div className="login-demo-info">
                    <div className="login-demo-username">{acc.username}</div>
                    <div className="login-demo-role" style={{ color: acc.color }}>{acc.role}</div>
                  </div>
                  <div className="login-demo-pwd">{acc.password}</div>
                </button>
              ))}
              <p className="login-demo-hint">Click any account to auto-fill credentials</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
