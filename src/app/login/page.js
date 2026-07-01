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
