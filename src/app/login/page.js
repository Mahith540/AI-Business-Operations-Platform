'use client';

import React, { useState, useEffect } from 'react';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    tenantName: '',
    industry: 'Technology',
    tone: 'professional'
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    setMounted(true);
    // Generate floating particles
    const p = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 10 + 8,
      delay: Math.random() * 5
    }));
    setParticles(p);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const path = isRegister ? '/api/auth/register' : '/api/auth/login';
    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('access_token', data.accessToken);
        window.location.href = '/';
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch {
      setError('Connection failure. Ensure server is active.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'google-user@darexai.com', name: 'Google Enterprise Developer' })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('access_token', data.accessToken);
        window.location.href = '/';
      } else {
        setError(data.error || 'Google login simulation failed');
      }
    } catch {
      setError('Google auth simulation request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Animated mesh background */}
      <div className="login-bg-mesh" />
      <div className="login-bg-orb login-bg-orb-1" />
      <div className="login-bg-orb login-bg-orb-2" />
      <div className="login-bg-orb login-bg-orb-3" />

      {/* Floating particles */}
      {mounted && particles.map(p => (
        <div
          key={p.id}
          className="login-particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`
          }}
        />
      ))}

      {/* Grid lines */}
      <div className="login-grid" />

      <div className="login-container">
        {/* Brand header above card */}
        <div className="login-brand-header">
          <div className="login-status-dot" />
          <span>AI Operations Platform · v2.0</span>
        </div>

        <div className="login-card">
          {/* Logo */}
          <div className="login-logo">
            <div className="login-logo-ring">
              <div className="login-logo-icon">
                <img src="/logo.jpg" alt="DareXAI" className="login-logo-img" />
              </div>
              <div className="login-logo-orbit" />
              <div className="login-logo-orbit login-logo-orbit-2" />
            </div>
            <h1 className="login-title">DareXAI</h1>
            <p className="login-subtitle">
              <span className="login-subtitle-dot" />
              AI Business Operations Platform
            </p>
            <div className="login-pills">
              <span className="login-pill">🔒 JWT + PKCE</span>
              <span className="login-pill">⚡ Gemini AI</span>
              <span className="login-pill">🌐 Multi-Tenant</span>
            </div>
          </div>

          {/* Google OAuth */}
          <button className="btn-google-new" onClick={handleGoogleLogin} disabled={loading}>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            <span>Continue with Google PKCE</span>
            <div className="btn-google-shine" />
          </button>

          <div className="login-divider">
            <div className="login-divider-line" />
            <span>or sign in with email</span>
            <div className="login-divider-line" />
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {isRegister && (
              <>
                <div className="login-field">
                  <label>Administrator Name</label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon">👤</span>
                    <input
                      type="text"
                      className="login-input"
                      placeholder="Alice Johnson"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="login-field">
                  <label>Business / Tenant Name</label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon">🏢</span>
                    <input
                      type="text"
                      className="login-input"
                      placeholder="Acme Corp"
                      value={formData.tenantName}
                      onChange={e => setFormData({ ...formData, tenantName: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="login-row-2">
                  <div className="login-field">
                    <label>Industry</label>
                    <select className="login-select" value={formData.industry} onChange={e => setFormData({ ...formData, industry: e.target.value })}>
                      <option value="Technology">Technology</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Finance">Finance</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="E-Commerce">E-Commerce</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="login-field">
                    <label>AI Tone</label>
                    <select className="login-select" value={formData.tone} onChange={e => setFormData({ ...formData, tone: e.target.value })}>
                      <option value="professional">Professional</option>
                      <option value="friendly">Friendly</option>
                      <option value="urgent">Direct</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="login-field">
              <label>Email Address</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">✉️</span>
                <input
                  type="email"
                  className="login-input"
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="login-field">
              <label>Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">🔑</span>
                <input
                  type="password"
                  className="login-input"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="login-error">
                <span>⚠️</span> {error}
              </div>
            )}

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? (
                <>
                  <div className="btn-spinner" />
                  <span>Authenticating…</span>
                </>
              ) : (
                <>
                  <span>{isRegister ? '🚀 Create Account' : '⚡ Sign In'}</span>
                  <div className="btn-login-shine" />
                </>
              )}
            </button>
          </form>

          <p className="login-toggle-text">
            {isRegister ? 'Already have an account?' : 'Need to onboard your business?'}{' '}
            <button className="login-toggle-btn" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Sign In →' : 'Register Now →'}
            </button>
          </p>

          {!isRegister && (
            <div className="login-demo-card">
              <div className="login-demo-label">
                <span className="login-demo-badge">DEMO</span>
                Quick Access
              </div>
              <div className="login-demo-creds">
                <div className="login-demo-item">
                  <span className="login-demo-key">Email</span>
                  <code>acme@darexai.com</code>
                </div>
                <div className="login-demo-item">
                  <span className="login-demo-key">Password</span>
                  <code>password123</code>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="login-footer">
          <span>🔐 256-bit encryption</span>
          <span>·</span>
          <span>🛡️ SOC-2 Ready</span>
          <span>·</span>
          <span>✅ Multi-Tenant Isolated</span>
        </div>
      </div>
    </div>
  );
}
