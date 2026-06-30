'use client';

import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, ShieldCheck, Key, Plus, Lock, Info } from 'lucide-react';

export default function Settings({ accessToken }) {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Key creation state
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [newKey, setNewKey] = useState({ name: '', key: '' });
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchKeys();
  }, [accessToken]);

  const fetchKeys = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/keys', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setKeys(data.keys || []);
      } else {
        setError(data.error || 'Failed to load integration keys.');
      }
    } catch (e) {
      setError('Connection error checking integration keys.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterKey = async (e) => {
    e.preventDefault();
    if (!newKey.name.trim() || !newKey.key.trim() || registering) return;

    setRegistering(true);
    try {
      const res = await fetch('/api/auth/keys', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newKey)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewKey({ name: '', key: '' });
        setShowKeyForm(false);
        fetchKeys();
      } else {
        alert(data.error || 'Failed to register key.');
      }
    } catch (err) {
      alert('Network error saving integration API Key.');
    } finally {
      setRegistering(false);
    }
  };

  const roles = [
    { role: 'Super Admin', access: 'Complete cluster control, billing settings, tenant initialization' },
    { role: 'Admin', access: 'Complete tenant operations, read/write database, register api integration credentials' },
    { role: 'Manager', access: 'Manage opportunities, edit contacts, assign tasks to agents' },
    { role: 'Employee', access: 'Search contacts, send whatsapp messages, log communication memos' },
    { role: 'Viewer', access: 'Read-only view access to dashboards and analytical forecasting charts' }
  ];

  return (
    <div className="flex flex-col gap-lg" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      
      {/* API keys credentials manager card */}
      <div className="card flex flex-col gap-md">
        <div className="card-header" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
          <h3 className="card-title flex items-center gap-xs">
            <Key size={14} /> API Integration Keys
          </h3>
          <span className="card-subtitle">Secure credentials</span>
        </div>

        {error && (
          <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', borderRadius: '4px', padding: '8px 12px', fontSize: '0.75rem', color: 'var(--danger)' }}>
            {error}
          </div>
        )}

        <div className="flex flex-col gap-sm">
          {loading && keys.length === 0 ? (
            <div className="spinner" />
          ) : keys.length === 0 ? (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No API integration keys registered.</p>
          ) : (
            keys.map(k => (
              <div key={k.id} style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', padding: '10px 14px', border: '1px solid var(--border-subtle)', borderRadius: '4px', background: 'var(--bg-primary)' }}>
                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{k.name}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    Key: {k.key.substring(0, 10)}... (encrypted)
                  </div>
                </div>
                <span className="status-badge won" style={{ fontSize: '0.625rem' }}>Active</span>
              </div>
            ))
          )}
        </div>

        <div style={{ marginTop: '8px' }}>
          {showKeyForm ? (
            <form onSubmit={handleRegisterKey} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-subtle)', borderRadius: '4px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '380px' }}>
              <h4 style={{ fontSize: '0.75rem', fontWeight: 700 }}>Register Integration Key</h4>
              
              <div className="form-group">
                <label className="form-label">Key Name / Provider</label>
                <input
                  type="text"
                  className="form-input"
                  value={newKey.name}
                  onChange={e => setNewKey(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Meta Cloud Sandbox"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Key Token String</label>
                <input
                  type="password"
                  className="form-input"
                  value={newKey.key}
                  onChange={e => setNewKey(prev => ({ ...prev, key: e.target.value }))}
                  placeholder="sk-proj-..."
                  required
                />
              </div>

              <div className="flex gap-sm" style={{ marginTop: '4px' }}>
                <button type="submit" className="btn btn-sm" disabled={registering}>
                  Save Secret
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowKeyForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowKeyForm(true)}>
              <Plus size={12} /> Add Key
            </button>
          )}
        </div>
      </div>

      {/* Role-Based Access Control card */}
      <div className="card flex flex-col gap-md">
        <div className="card-header" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
          <h3 className="card-title flex items-center gap-xs">
            <Lock size={14} /> Role-Based Access Controls (RBAC)
          </h3>
          <span className="card-subtitle">Tenant permissions Isolation</span>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Role Profile</th>
                <th>Permissions Scope Description</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600 }}>{r.role}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{r.access}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
