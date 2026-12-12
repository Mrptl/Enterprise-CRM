import React, { useState } from 'react';
import { FlaskConical, KeyRound, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { Badge } from '../components/ui/Badge';

interface TrialAccount {
  roleLabel: string;
  name: string;
  email: string;
  password: string;
  scope: string;
}

const TRIAL_ACCOUNTS: TrialAccount[] = [
  {
    roleLabel: 'Commercial Director (Admin)',
    name: 'Dr. Arvind Kulkarni',
    email: 'director@centurypharma-demo.com',
    password: 'Century@2026',
    scope: 'Full access, approvals & admin role provisioning',
  },
  {
    roleLabel: 'Regional Manager',
    name: 'Meera Deshmukh',
    email: 'manager@centurypharma-demo.com',
    password: 'Century@2026',
    scope: 'Pipeline, RM sample approvals & regional reports',
  },
  {
    roleLabel: 'Field Executive',
    name: 'Rohan Nair',
    email: 'field@centurypharma-demo.com',
    password: 'Century@2026',
    scope: 'Field visits, leads, sample requests & POs',
  },
  {
    roleLabel: 'Quality & Regulatory',
    name: 'Dr. Kavita Iyer',
    email: 'qa@centurypharma-demo.com',
    password: 'Century@2026',
    scope: 'COA / USDMF governance, CAPA & QA sample clearance',
  },
];

export const AuthPage: React.FC = () => {
  const { signIn, signUp } = useCrm();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (!res.ok) setErrorMsg(res.message ?? 'Invalid email or password.');
      } else {
        if (!fullName.trim()) {
          setErrorMsg('Please enter your full name.');
          setBusy(false);
          return;
        }
        const res = await signUp(fullName, email, password);
        if (!res.ok) {
          setErrorMsg(res.message ?? 'Could not create employee account.');
        } else if (res.needsEmailConfirmation) {
          setInfoMsg(res.message ?? 'Check your inbox to confirm your email.');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleQuickTrialLogin = async (acct: TrialAccount) => {
    setMode('signin');
    setEmail(acct.email);
    setPassword(acct.password);
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const res = await signIn(acct.email, acct.password);
      if (!res.ok) setErrorMsg(res.message ?? 'Trial login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-app)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Login / Sign Up Card */}
        <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-mark" style={{ width: 40, height: 40 }}>
              <FlaskConical size={22} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }}>
                Century Pharma Pvt Ltd
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Enterprise API & Regulatory CRM Portal
              </div>
            </div>
          </div>

          <div className="tabs" style={{ width: '100%' }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'signin' ? 'active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
            >
              <KeyRound size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
              Employee Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
            >
              <UserPlus size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
              New Employee Sign Up
            </button>
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger-text)',
                fontSize: 12.5,
              }}
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="notice-banner" style={{ marginBottom: 0 }}>
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'signup' && (
              <div className="form-field">
                <label className="form-label">Full Name</label>
                <input
                  required
                  className="input"
                  placeholder="e.g., Priya Nair"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            )}

            <div className="form-field">
              <label className="form-label">Corporate Email</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  required
                  type="email"
                  className="input"
                  style={{ width: '100%', paddingLeft: 32 }}
                  placeholder="name@centurypharma-demo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  required
                  type="password"
                  minLength={6}
                  className="input"
                  style={{ width: '100%', paddingLeft: 32 }}
                  placeholder="Enter password (min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-subtle)',
                  padding: '9px 11px',
                  borderRadius: 8,
                  border: '1px solid var(--border-subtle)',
                }}
              >
                Roles are provisioned strictly by an Administrator. New sign-ups receive{' '}
                <strong>Field Executive</strong> access by default unless pre-assigned by email in
                Team Administration.
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={busy}
              style={{ height: 38, marginTop: 4 }}
            >
              {busy
                ? 'Authenticating...'
                : mode === 'signin'
                ? 'Sign In to Workspace'
                : 'Create Employee Account'}
            </button>
          </form>
        </div>

        {/* Right: 4 Role-Based Trial Employee IDs */}
        <div
          className="card"
          style={{
            padding: 24,
            background: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <ShieldCheck size={17} color="var(--brand-primary)" />
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
                Role-Assigned Trial Logins
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
              In enterprise mode, roles are bound to each employee email in Supabase and cannot be
              switched manually inside the app. Click any trial account below to sign in as that
              role:
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {TRIAL_ACCOUNTS.map((acct) => (
              <div
                key={acct.email}
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10,
                  padding: '11px 13px',
                  background: 'var(--bg-app)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{acct.name}</span>
                    <Badge tone="success">{acct.roleLabel}</Badge>
                  </div>
                  <div className="mono" style={{ fontSize: 11.5, color: 'var(--text-primary)', marginTop: 4 }}>
                    {acct.email}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {acct.scope}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={() => void handleQuickTrialLogin(acct)}
                >
                  Sign In
                </button>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 'auto',
              fontSize: 11.5,
              color: 'var(--text-muted)',
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: 6,
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <span>Trial Password (all 4 accounts):</span>
            <code className="mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Century@2026
            </code>
          </div>
        </div>
      </div>
    </div>
  );
};
