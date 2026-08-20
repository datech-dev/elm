import React from 'react';
import { ShieldOff, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AccessDenied() {
  const navigate = useNavigate();
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minHeight: '60vh', textAlign: 'center', padding: 40,
    }}>
      <div style={{
        width: 90, height: 90, borderRadius: 24,
        background: 'var(--danger-bg)',
        border: '1px solid rgba(239,68,68,0.25)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 24,
        boxShadow: '0 0 40px rgba(239,68,68,0.15)',
      }}>
        <ShieldOff size={40} style={{ color: 'var(--danger-light)' }} />
      </div>

      <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Access Denied</h2>
      <p style={{ fontSize: 15, color: 'var(--text-secondary)', maxWidth: 380, marginBottom: 6, lineHeight: 1.6 }}>
        You don't have permission to view this page. Contact your administrator to request access.
      </p>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 32 }}>
        Error 403 — Forbidden
      </p>

      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} /> Go Back
        </button>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
