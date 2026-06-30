'use client';

import React, { useState } from 'react';
import { Bot, Mail, Lock, Sparkles, User, Briefcase } from 'lucide-react';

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
    } catch (err) {
      setError('Connection failure. Ensure server is active.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);

    try {
      // Simulated OAuth redirect & stateful code challenge exchange PKCE
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'google-user@darexai.com',
          name: 'Google Enterprise Developer'
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        localStorage.setItem('access_token', data.accessToken);
        window.location.href = '/';
      } else {
        setError(data.error || 'Google login simulation failed');
      }
    } catch (err) {
      setError('Google auth simulation request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-icon">🤖</div>
            <h1>DareXAI</h1>
            <p>AI Business Operations Platform</p>
          </div>

          <button className="btn btn-google btn-full" onClick={handleGoogleLogin} disabled={loading}>
            <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Google Identity PKCE
          </button>

          <div className="login-divider">or sign in with email</div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            {isRegister && (
              <>
                <div className="form-group">
                  <label className="form-label">Administrator Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Alice Johnson"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Business / Tenant Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Acme Corp"
                    value={formData.tenantName}
                    onChange={(e) => setFormData({ ...formData, tenantName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Industry Sector</label>
                  <select
                    className="form-select"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  >
                    <option value="Technology">Technology & Software</option>
                    <option value="Marketing">Marketing Agency</option>
                    <option value="Finance">Finance & Investment</option>
                    <option value="Healthcare">Healthcare Operations</option>
                    <option value="E-Commerce">E-Commerce Retailing</option>
                    <option value="Other">Other Services</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Assistant Communication Tone</label>
                  <select
                    className="form-select"
                    value={formData.tone}
                    onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                  >
                    <option value="professional">Professional / Corporate</option>
                    <option value="friendly">Friendly / Casual</option>
                    <option value="urgent">Direct / Action-oriented</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            {error && <p style={{ color: 'var(--danger)', fontSize: '0.8125rem', textAlign: 'center' }}>{error}</p>}

            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 'var(--space-sm)' }} disabled={loading}>
              {loading ? 'Authenticating...' : (isRegister ? 'Register Account' : 'Sign In')}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 'var(--space-lg)' }}>
            {isRegister ? 'Already have an account?' : 'Need to onboard your business?'} {' '}
            <button className="tab active" style={{ padding: 0, border: 'none', background: 'none', font: 'inherit', textDecoration: 'underline', color: 'var(--accent-primary-light)', cursor: 'pointer' }} onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Sign In' : 'Register Now'}
            </button>
          </p>

          {!isRegister && (
            <div className="card" style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', textAlign: 'center' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Demo Admin credentials: **acme@darexai.com** / **password123**
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
