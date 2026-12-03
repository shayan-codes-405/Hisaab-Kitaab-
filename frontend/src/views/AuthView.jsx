import React, { useState } from 'react';
import { useAuth, API_BASE } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { STATES_LIST, UT_LIST } from '../constants/states';
import { PasswordInput } from '../components/PasswordInput';
import { ThemeToggle } from '../components/ThemeToggle';

export const BUSINESS_SECTORS = [
  { id: 'stationery', name: 'Books & Stationery', desc: 'Notebooks, pens, paper reams, office stationery' },
  { id: 'pharmacy', name: 'Pharmacy & Healthcare', desc: 'Medicines, batches, formulations, syrups' },
  { id: 'electronics', name: 'Mobile & Electronics', desc: 'Smartphones, serial/IMEI, accessories, warranty' },
  { id: 'electricals', name: 'Electricals & Lighting', desc: 'LED lights, wattage, switches, wiring' },
  { id: 'automobile', name: 'Automobile & Spares', desc: 'OEM parts, bike/car compatibility, hardware' },
  { id: 'garments', name: 'Garments & Fashion', desc: 'Clothing, sizes, fabrics, apparel' },
  { id: 'cafe', name: 'Cafe & Fast Food', desc: 'Dining, snacks, food parcels, restaurant items' },
  { id: 'general', name: 'General Retail & Grocery', desc: 'FMCG, departmental store, custom goods' }
];

export const AuthView = () => {
  const { login, signup } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login'); // 'login', 'signup', or 'forgot'
  const [loginRoleHint, setLoginRoleHint] = useState('admin'); // 'admin' | 'staff'
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emptyLogin = {
    username: '',
    password: ''
  };

  const emptySignup = {
    username: '',
    password: '',
    full_name: '',
    business_name: '',
    business_category: 'stationery',
    gstin: '',
    phone: '',
    email: '',
    state: 'Maharashtra',
    address: ''
  };

  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [signupForm, setSignupForm] = useState(emptySignup);

  const [forgotStep, setForgotStep] = useState(1);
  const [forgotForm, setForgotForm] = useState({
    username: '',
    otp: '',
    new_password: '',
    confirm_password: ''
  });
  const [forgotOtpInfo, setForgotOtpInfo] = useState(null);

  const switchMode = (newMode) => {
    setMode(newMode);
    if (newMode !== 'login') setLoginForm({ ...emptyLogin });
    if (newMode !== 'signup') setSignupForm({ ...emptySignup });
    if (newMode !== 'forgot') {
      setForgotStep(1);
      setForgotForm({ username: '', otp: '', new_password: '', confirm_password: '' });
      setForgotOtpInfo(null);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginForm.username || !loginForm.password) return;
    setIsSubmitting(true);
    const success = await login(loginForm.username, loginForm.password);
    setIsSubmitting(false);
    if (success) {
      setLoginForm({ ...emptyLogin });
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!signupForm.username.trim() || !signupForm.password.trim() || !signupForm.full_name.trim()) {
      showToast('Please fill in username, password, and owner name.', 'warning');
      return;
    }
    if (!signupForm.business_name.trim() || !signupForm.phone.trim() || !signupForm.state.trim()) {
      showToast('Please fill in all mandatory business fields (Business Name, Phone, and State).', 'warning');
      return;
    }

    setIsSubmitting(true);
    const success = await signup(signupForm);
    setIsSubmitting(false);
    if (success) {
      setSignupForm({ ...emptySignup });
      setLoginForm({ ...emptyLogin });
    }
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    const cleanUser = forgotForm.username.trim();
    if (!cleanUser) {
      showToast('Please enter your account username.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/forgot-password/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to send verification code.');
      }
      setForgotOtpInfo(data);
      setForgotStep(2);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotVerifyReset = async (e) => {
    e.preventDefault();
    if (!forgotForm.otp.trim()) {
      showToast('Please enter the 6-digit verification OTP.', 'warning');
      return;
    }
    if (forgotForm.new_password.length < 6) {
      showToast('New password must be at least 6 characters long.', 'warning');
      return;
    }
    if (forgotForm.new_password !== forgotForm.confirm_password) {
      showToast('New passwords do not match. Please retype them carefully.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/forgot-password/verify-reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: forgotForm.username.trim(),
          otp: forgotForm.otp.trim(),
          new_password: forgotForm.new_password
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to reset password.');
      }
      showToast(data.message, 'success');
      setLoginForm({
        username: forgotForm.username.trim(),
        password: ''
      });
      switchMode('login');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-split-shell">
      {/* ================================================================== */}
      {/* LEFT SHOWCASE PANEL: 2026 EDITORIAL SAAS + FLOATING GLASS BENTO UI */}
      {/* ================================================================== */}
      <section className="auth-hero-panel">
        <div className="auth-hero-dot-grid" aria-hidden="true" />
        <div className="auth-hero-orb auth-hero-orb-1" aria-hidden="true" />
        <div className="auth-hero-orb auth-hero-orb-2" aria-hidden="true" />

        <div className="auth-hero-inner">
          {/* Top Brand Lockup */}
          <div className="auth-hero-brand-row">
            <div className="auth-hero-hex-badge">
              <svg width="26" height="26" viewBox="0 0 140 140" fill="none">
                <polygon
                  points="70,12 120,41 120,99 70,128 20,99 20,41"
                  stroke="#E2E8F0"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line x1="15" y1="34" x2="63" y2="6" stroke="#60A5FA" strokeWidth="6" strokeLinecap="round" />
                <line x1="77" y1="134" x2="125" y2="106" stroke="#60A5FA" strokeWidth="6" strokeLinecap="round" />
                <text
                  x="70"
                  y="82"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="38"
                  fontWeight="800"
                  fontFamily="Manrope, Inter, sans-serif"
                >
                  HK
                </text>
              </svg>
            </div>
            <span className="auth-hero-brand-name">HisabKitab</span>
          </div>

          {/* Center Showcase Group: Headline + Subtitle + Glass Bento UI */}
          <div className="auth-hero-center-group">
            <h1 className="auth-hero-headline">
              Run your store with{' '}
              <span className="auth-hero-headline-accent">effortless clarity.</span>
            </h1>
            <p className="auth-hero-lead">
              Complete store management. Billing, inventory, and accounts — unified in one fast workspace.
            </p>

            {/* Floating Glassmorphic Bento Product Preview (Clean Zero-Overlap Stack) */}
            <div className="auth-bento-stage">
              <div className="auth-bento-card">
                <div className="auth-bento-header">
                  <div>
                    <div className="auth-bento-label">Store Overview</div>
                    <div className="auth-bento-amount">
                      <span>₹2,48,920</span>
                      <span className="auth-bento-delta">+18.4%</span>
                    </div>
                  </div>
                  <div className="auth-bento-live-pill">
                    <span className="auth-bento-live-dot" />
                    <span>Live Sync</span>
                  </div>
                </div>

                {/* Crisp Vector Sparkline Chart */}
                <div className="auth-bento-chart">
                  <svg viewBox="0 0 360 76" fill="none" preserveAspectRatio="none" style={{ width: '100%', height: '58px', display: 'block' }}>
                    <defs>
                      <linearGradient id="hkBentoArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,62 C36,58 54,40 92,44 C130,48 148,24 184,28 C220,32 242,13 280,18 C312,22 334,9 360,6 L360,76 L0,76 Z"
                      fill="url(#hkBentoArea)"
                    />
                    <path
                      d="M0,62 C36,58 54,40 92,44 C130,48 148,24 184,28 C220,32 242,13 280,18 C312,22 334,9 360,6"
                      stroke="#60A5FA"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="280" cy="18" r="4" fill="#93C5FD" />
                    <circle cx="280" cy="18" r="8" fill="rgba(96, 165, 250, 0.25)" />
                  </svg>
                </div>

                {/* 3 Glass Stat Tiles */}
                <div className="auth-bento-stats">
                  <div className="auth-bento-stat-tile">
                    <span className="auth-bento-stat-key">POS Billing</span>
                    <span className="auth-bento-stat-val">Instant</span>
                  </div>
                  <div className="auth-bento-stat-tile">
                    <span className="auth-bento-stat-key">Tax Split</span>
                    <span className="auth-bento-stat-val">CGST / IGST</span>
                  </div>
                  <div className="auth-bento-stat-tile">
                    <span className="auth-bento-stat-key">Inventory</span>
                    <span className="auth-bento-stat-val">Multi-Unit</span>
                  </div>
                </div>
              </div>

              {/* Clean Second Bento Row (Zero Overlap) */}
              <div className="auth-bento-subrow">
                <div className="auth-bento-activity-card">
                  <span className="auth-bento-chip-icon">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#F8FAFC', lineHeight: 1.25 }}>
                      GST Invoice #1042 Paid
                    </div>
                    <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                      PDF compiled &amp; SMS receipt sent
                    </div>
                  </div>
                  <span className="auth-bento-badge-tag">Verified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-Left Corner: Minimal Capability Footer */}
          <div className="auth-hero-bottom-corner">
            <div className="auth-hero-footer">
              <span>Multi-Branch Ready</span>
              <span className="auth-hero-sep" />
              <span>GST Compliant</span>
              <span className="auth-hero-sep" />
              <span>Real-Time Ledger</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* RIGHT FORM PANEL: 2026 MINIMALIST SAAS WORKSPACE SIGN IN           */}
      {/* ================================================================== */}
      <section className="auth-form-panel">
        <div className="auth-form-topbar">
          <div className="auth-mobile-brand">
            <span className="auth-mobile-brand-dot">HK</span>
            <span>HisabKitab</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              className="auth-help-btn"
              title="Login & account help"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span>Help</span>
            </button>
            <ThemeToggle compact />
          </div>
        </div>

        <div
          className="auth-form-inner"
          style={{ maxWidth: mode === 'signup' ? '500px' : '384px' }}
        >
          {/* MODE 1: SIGN IN */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} autoComplete="off">
              <div style={{ marginBottom: '26px' }}>
                <span className="auth-eyebrow-pill">Store Portal</span>
                <h2 className="auth-form-title">Welcome back</h2>
                <p className="auth-form-subtitle">
                  Enter your credentials to open your workspace.
                </p>
              </div>

              {/* 2026 Segmented Track Switcher: Admin | Staff */}
              <div style={{ marginBottom: '20px' }}>
                <label className="auth-field-label">Sign in as</label>
                <div className="auth-segmented-track">
                  <button
                    type="button"
                    onClick={() => setLoginRoleHint('admin')}
                    className={`auth-segmented-btn ${loginRoleHint === 'admin' ? 'active' : ''}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <polyline points="9 12 11 14 15 10" />
                    </svg>
                    <span>Admin</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoginRoleHint('staff')}
                    className={`auth-segmented-btn ${loginRoleHint === 'staff' ? 'active' : ''}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>Staff</span>
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Username</label>
                <div className="auth-input-wrap">
                  <svg className="auth-input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    type="text"
                    required
                    name="hk_login_user"
                    autoComplete="off"
                    className="form-input auth-clean-input auth-input-with-icon"
                    placeholder={loginRoleHint === 'admin' ? 'Enter admin username' : 'Enter staff username'}
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                  <label className="auth-field-label" style={{ marginBottom: 0 }}>Password</label>
                  {loginRoleHint === 'admin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="auth-inline-link"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <PasswordInput
                  required
                  name="hk_login_pass"
                  autoComplete="new-password"
                  className="form-input auth-clean-input"
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
                {loginRoleHint === 'staff' && (
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '7px' }}>
                    Forgot password? Contact your Store Admin for a quick reset.
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn auth-submit-btn"
              >
                <span>{isSubmitting ? 'Signing in...' : 'Sign in to workspace'}</span>
                {!isSubmitting && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                )}
              </button>

              <div className="auth-bottom-divider">
                <span>New to HisabKitab?</span>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="auth-inline-link"
                  style={{ fontSize: '13px', fontWeight: 700 }}
                >
                  Create store workspace
                </button>
              </div>
            </form>
          )}

          {/* MODE 2: FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <div>
              <div style={{ marginBottom: '22px' }}>
                <span className="auth-eyebrow-pill">Account Recovery</span>
                <h2 className="auth-form-title" style={{ fontSize: '23px' }}>
                  Reset Admin Password
                </h2>
                <p className="auth-form-subtitle">
                  {forgotStep === 1
                    ? 'Enter your Admin username to receive an SMS verification code.'
                    : `Enter the 6-digit code sent to •••• ${forgotOtpInfo?.phone_hint || '••••'}.`}
                </p>
              </div>

              {forgotStep === 1 && (
                <form onSubmit={handleForgotSendOtp}>
                  <div className="form-group" style={{ marginBottom: '18px' }}>
                    <label className="auth-field-label">Admin Username</label>
                    <input
                      type="text"
                      required
                      className="form-input auth-clean-input"
                      placeholder="e.g. admin"
                      value={forgotForm.username}
                      onChange={(e) => setForgotForm({ ...forgotForm, username: e.target.value })}
                    />
                  </div>

                  <button type="submit" disabled={isSubmitting} className="btn auth-submit-btn">
                    {isSubmitting ? 'Sending Code...' : 'Send Verification OTP'}
                  </button>

                  <div className="auth-bottom-divider">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="auth-inline-link"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}

              {forgotStep === 2 && (
                <form onSubmit={handleForgotVerifyReset}>
                  <div className="form-group">
                    <label className="auth-field-label">6-Digit Verification Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      className="form-input auth-clean-input"
                      placeholder="••••••"
                      value={forgotForm.otp}
                      onChange={(e) => setForgotForm({ ...forgotForm, otp: e.target.value })}
                      style={{
                        letterSpacing: '0.28em',
                        textAlign: 'center',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '16px'
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="auth-field-label">New Password</label>
                    <PasswordInput
                      required
                      minLength={6}
                      className="form-input auth-clean-input"
                      placeholder="Min 6 characters"
                      value={forgotForm.new_password}
                      onChange={(e) => setForgotForm({ ...forgotForm, new_password: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '18px' }}>
                    <label className="auth-field-label">Confirm Password</label>
                    <PasswordInput
                      required
                      minLength={6}
                      className="form-input auth-clean-input"
                      placeholder="Re-type new password"
                      value={forgotForm.confirm_password}
                      onChange={(e) => setForgotForm({ ...forgotForm, confirm_password: e.target.value })}
                    />
                  </div>

                  <button type="submit" disabled={isSubmitting} className="btn auth-submit-btn">
                    {isSubmitting ? 'Resetting...' : 'Reset Password'}
                  </button>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '18px', fontSize: '12.5px' }}>
                    <button
                      type="button"
                      onClick={() => setForgotStep(1)}
                      style={{ background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer', padding: 0 }}
                    >
                      Re-enter username
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="auth-inline-link"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* MODE 3: SIGN UP */}
          {mode === 'signup' && (
            <form onSubmit={handleSignup}>
              <div style={{ marginBottom: '18px' }}>
                <span className="auth-eyebrow-pill">New Merchant</span>
                <h2 className="auth-form-title" style={{ fontSize: '23px' }}>
                  Create your store workspace
                </h2>
                <p className="auth-form-subtitle">
                  Register your business and owner admin account.
                </p>
              </div>

              <div className="form-group">
                <label className="auth-field-label">
                  Business Name <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  className="form-input auth-clean-input"
                  placeholder="e.g. Apex Electronics, Metro Stationers"
                  value={signupForm.business_name}
                  onChange={(e) => setSignupForm({ ...signupForm, business_name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="auth-field-label">
                  Primary Trade Category <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                </label>
                <select
                  className="form-select auth-clean-input"
                  required
                  value={signupForm.business_category}
                  onChange={(e) => setSignupForm({ ...signupForm, business_category: e.target.value })}
                >
                  {BUSINESS_SECTORS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="auth-field-label">
                    State <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                  </label>
                  <select
                    className="form-select auth-clean-input"
                    required
                    value={signupForm.state}
                    onChange={(e) => setSignupForm({ ...signupForm, state: e.target.value })}
                  >
                    <option value="">-- Select State or UT --</option>
                    <optgroup label="States (28)">
                      {STATES_LIST.map((s) => (
                        <option key={s.code} value={s.name}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Union Territories (8)">
                      {UT_LIST.map((u) => (
                        <option key={u.code} value={u.name}>
                          {u.name} ({u.code})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div className="form-group">
                  <label className="auth-field-label">
                    Phone <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    className="form-input auth-clean-input"
                    placeholder="9876543210"
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="auth-field-label">GSTIN (Optional)</label>
                  <input
                    type="text"
                    className="form-input auth-clean-input"
                    placeholder="15-digit GSTIN"
                    maxLength={15}
                    value={signupForm.gstin}
                    onChange={(e) => setSignupForm({ ...signupForm, gstin: e.target.value.toUpperCase() })}
                  />
                </div>

                <div className="form-group">
                  <label className="auth-field-label">Email (Optional)</label>
                  <input
                    type="email"
                    className="form-input auth-clean-input"
                    placeholder="store@business.com"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="auth-field-label">Shop Address (Optional)</label>
                <input
                  type="text"
                  className="form-input auth-clean-input"
                  placeholder="Shop #12, Market Complex"
                  value={signupForm.address}
                  onChange={(e) => setSignupForm({ ...signupForm, address: e.target.value })}
                />
              </div>

              <div style={{ borderTop: '1px solid var(--color-stone)', paddingTop: '12px', marginTop: '4px' }}>
                <div className="form-group">
                  <label className="auth-field-label">
                    Owner Full Name <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input auth-clean-input"
                    placeholder="e.g. Rajesh Kumar"
                    value={signupForm.full_name}
                    onChange={(e) => setSignupForm({ ...signupForm, full_name: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="auth-field-label">
                      Username <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input auth-clean-input"
                      placeholder="rajesh_admin"
                      value={signupForm.username}
                      onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="auth-field-label">
                      Password <span style={{ color: 'var(--color-terracotta)' }}>*</span>
                    </label>
                    <PasswordInput
                      required
                      minLength={6}
                      className="form-input auth-clean-input"
                      placeholder="Min 6 characters"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} className="btn auth-submit-btn">
                {isSubmitting ? 'Creating Workspace...' : 'Create Workspace'}
              </button>

              <div className="auth-bottom-divider">
                <span>Already have an account?</span>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="auth-inline-link"
                  style={{ fontSize: '13px', fontWeight: 700 }}
                >
                  Sign In
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="auth-form-footer">
          HisabKitab Cloud Billing &amp; Inventory
        </div>
      </section>

      {/* Quick Sign-In Help Modal */}
      {showHelpModal && (
        <div className="modal-backdrop" onClick={() => setShowHelpModal(false)}>
          <div
            className="modal-sheet"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '420px', borderRadius: '14px', overflow: 'hidden' }}
          >
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: 'var(--color-forest)' }}>
                  HisabKitab Sign-In Help
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: 'var(--color-muted)' }}>
                  Quick access guide for store owners &amp; staff
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '16px', color: 'var(--color-muted)', cursor: 'pointer', padding: '4px' }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12.5px', color: 'var(--color-charcoal)' }}>
              <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--color-stone-light)', border: '1px solid var(--color-stone)' }}>
                <div style={{ fontWeight: 700, marginBottom: '3px', color: 'var(--color-forest)' }}>Store Admin / Owner</div>
                <div style={{ color: 'var(--color-muted)', lineHeight: 1.45 }}>
                  Full access to Analytics Dashboard, Invoices, Inventory, Multi-Branch Switcher, and Staff Management. Can reset password via registered SMS OTP.
                </div>
              </div>
              <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--color-stone-light)', border: '1px solid var(--color-stone)' }}>
                <div style={{ fontWeight: 700, marginBottom: '3px', color: 'var(--color-forest)' }}>Staff (Cashier / Storekeeper)</div>
                <div style={{ color: 'var(--color-muted)', lineHeight: 1.45 }}>
                  Sign in using credentials created by your Store Admin. Cashiers route directly to Billing; Storekeepers route to Inventory.
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setShowHelpModal(false)} className="btn btn-primary btn-sm">
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthView;
